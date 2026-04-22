from flask import Blueprint, request, jsonify, abort, g
import repository.posts as repo
from auth.jwt_utils import jwt_required, role_required

posts_bp = Blueprint("posts", __name__, url_prefix="/posts")


@posts_bp.get("")
@jwt_required
def list_posts():
    if g.user.get("role") == "moderator":
        return jsonify(repo.find_all(include_owner=True))
    return jsonify(repo.find_all(user_id=g.user["uid"]))


@posts_bp.get("/<int:post_id>")
@jwt_required
def get_post(post_id: int):
    row = repo.find_by_id(post_id)
    if row is None:
        abort(404, description="Post not found")
    if g.user.get("role") != "moderator" and row["userId"] != g.user["uid"]:
        abort(403, description="Forbidden: you can only view your own posts")
    return jsonify(row)


@posts_bp.post("")
@jwt_required
def create_post():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        abort(400, description="title is required")
    is_mod = g.user.get("role") == "moderator"
    user_id = data.get("userId") if is_mod else g.user["uid"]
    row = repo.create(user_id, title, (data.get("body") or "").strip())
    return jsonify(repo.with_owner(row) if is_mod else row), 201


@posts_bp.put("/<int:post_id>")
@jwt_required
def update_post(post_id: int):
    existing = repo.find_by_id(post_id)
    if existing is None:
        abort(404, description="Post not found")
    if g.user.get("role") != "moderator" and existing["userId"] != g.user["uid"]:
        abort(403, description="Forbidden: you can only edit your own posts")
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        abort(400, description="title is required")
    is_mod = g.user.get("role") == "moderator"
    user_id = data.get("userId", existing["userId"]) if is_mod else existing["userId"]
    row = repo.replace(post_id, user_id, title, (data.get("body") or "").strip())
    return jsonify(repo.with_owner(row) if is_mod else row)


_PATCHABLE = {"userId", "title", "body"}

@posts_bp.patch("/<int:post_id>")
@jwt_required
def patch_post(post_id: int):
    existing = repo.find_by_id(post_id)
    if existing is None:
        abort(404, description="Post not found")
    if g.user.get("role") != "moderator" and existing["userId"] != g.user["uid"]:
        abort(403, description="Forbidden: you can only edit your own posts")
    data = request.get_json(silent=True) or {}
    if not any(k in _PATCHABLE for k in data):
        abort(400, description="Nothing to update")
    row = repo.patch(post_id, data)
    if row is None:
        abort(404, description="Post not found")
    is_mod = g.user.get("role") == "moderator"
    return jsonify(repo.with_owner(row) if is_mod else row)


@posts_bp.delete("/<int:post_id>")
@jwt_required
@role_required("moderator")
def delete_post(post_id: int):
    if not repo.delete(post_id):
        abort(404, description="Post not found")
    return "", 204

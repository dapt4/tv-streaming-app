from flask import Blueprint, request, jsonify, abort, g
import repository.content as repo
from auth.jwt_utils import jwt_required, role_required

content_bp = Blueprint("content", __name__, url_prefix="/content")

_VALID_TYPES = {"movie", "series"}


def _parse_seasons(raw: list) -> list[dict]:
    seasons = []
    for s in raw:
        sn = s.get("seasonNumber")
        title = (s.get("title") or "").strip()
        ep = s.get("episodeCount")
        if not isinstance(sn, int) or sn < 1:
            abort(400, description="Each season must have a valid seasonNumber (int >= 1)")
        if not title:
            abort(400, description="Each season must have a title")
        if not isinstance(ep, int) or ep < 1:
            abort(400, description="Each season must have a valid episodeCount (int >= 1)")
        seasons.append({"seasonNumber": sn, "title": title, "episodeCount": ep})
    return seasons


def _parse_body(data: dict) -> tuple[dict, list[dict]]:
    title = (data.get("title") or "").strip()
    if not title:
        abort(400, description="title is required")

    content_type = (data.get("type") or "").strip()
    if content_type not in _VALID_TYPES:
        abort(400, description="type must be 'movie' or 'series'")

    image_url = (data.get("imageUrl") or "").strip()
    if not image_url:
        abort(400, description="imageUrl is required")

    release_year = data.get("releaseYear")
    if not isinstance(release_year, int) or release_year < 1888:
        abort(400, description="releaseYear must be a valid integer year")

    rating_raw = data.get("rating", 0)
    if isinstance(rating_raw, bool) or not isinstance(rating_raw, (int, float)):
        abort(400, description="rating must be a number between 0 and 5")
    rating = float(rating_raw)
    if rating < 0 or rating > 5:
        abort(400, description="rating must be between 0 and 5")

    payload = {
        "title": title,
        "synopsis": (data.get("synopsis") or "").strip(),
        "type": content_type,
        "imageUrl": image_url,
        "releaseYear": release_year,
        "rating": rating,
    }

    seasons = []
    if content_type == "series":
        raw_seasons = data.get("seasons") or []
        seasons = _parse_seasons(raw_seasons)

    return payload, seasons


@content_bp.get("")
@jwt_required
def list_content():
    type_filter = request.args.get("type")
    search = request.args.get("search")
    only_favorites = request.args.get("favorites") in ("1", "true")
    if type_filter and type_filter not in _VALID_TYPES:
        abort(400, description="type must be 'movie' or 'series'")
    return jsonify(repo.find_all(
        user_id=g.user["uid"],
        type_filter=type_filter,
        search=search,
        only_favorites=only_favorites,
    ))


@content_bp.get("/favorites")
@jwt_required
def list_favorites():
    return jsonify(repo.find_all(user_id=g.user["uid"], only_favorites=True))


@content_bp.get("/<int:content_id>")
@jwt_required
def get_content(content_id: int):
    item = repo.find_by_id(content_id, user_id=g.user["uid"])
    if item is None:
        abort(404, description="Content not found")
    return jsonify(item)


@content_bp.post("/<int:content_id>/favorite")
@jwt_required
def add_favorite(content_id: int):
    if not repo.add_favorite(g.user["uid"], content_id):
        abort(404, description="Content not found")
    return "", 204


@content_bp.delete("/<int:content_id>/favorite")
@jwt_required
def remove_favorite(content_id: int):
    if not repo.remove_favorite(g.user["uid"], content_id):
        abort(404, description="Favorite not found")
    return "", 204


@content_bp.post("")
@jwt_required
@role_required("moderator")
def create_content():
    data = request.get_json(silent=True) or {}
    payload, seasons = _parse_body(data)
    created = repo.create(payload, seasons=seasons, created_by=g.user["uid"])
    return jsonify(created), 201


@content_bp.put("/<int:content_id>")
@jwt_required
@role_required("moderator")
def update_content(content_id: int):
    if repo.find_by_id(content_id, user_id=g.user["uid"]) is None:
        abort(404, description="Content not found")
    data = request.get_json(silent=True) or {}
    payload, seasons = _parse_body(data)
    updated = repo.replace(content_id, payload, seasons=seasons)
    return jsonify(updated)


@content_bp.delete("/<int:content_id>")
@jwt_required
@role_required("moderator")
def delete_content(content_id: int):
    if not repo.delete(content_id):
        abort(404, description="Content not found")
    return "", 204

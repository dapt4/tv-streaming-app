from flask import Blueprint, request, jsonify, abort, g
from sqlalchemy.exc import IntegrityError
import repository.users as users_repo
from auth.jwt_utils import issue_token, jwt_required

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        abort(400, description="username and password are required")

    user = users_repo.find_by_username(username)
    if not user or not users_repo.verify_password(password, user["password_hash"]):
        abort(401, description="Invalid credentials")

    token = issue_token(user)
    return jsonify({
        "token": token,
        "username": user["username"],
        "userId": user["id"],
        "role": user["role"],
        "subscribed": user["subscribed"],
    })


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if len(username) < 3:
        abort(400, description="username must be at least 3 characters")
    if len(password) < 6:
        abort(400, description="password must be at least 6 characters")
    if len(password.encode("utf-8")) > 72:
        abort(400, description="password cannot be longer than 72 bytes")

    if users_repo.find_by_username(username):
        abort(409, description="username already exists")

    try:
        created = users_repo.create(username, password)
    except IntegrityError:
        abort(409, description="username already exists")

    token = issue_token(created)
    return jsonify({
        "token": token,
        "username": created["username"],
        "userId": created["id"],
        "role": created["role"],
        "subscribed": created["subscribed"],
    }), 201


@auth_bp.post("/subscribe")
@jwt_required
def subscribe():
    data = request.get_json(silent=True) or {}
    card_number = data.get("cardNumber")

    if not isinstance(card_number, int) or not (100000 <= card_number <= 999999):
        abort(400, description="cardNumber must be a 6-digit integer")

    user = users_repo.subscribe(g.user["uid"], card_number)
    if user is None:
        abort(404, description="User not found")

    return jsonify({
        "username": user["username"],
        "userId": user["id"],
        "role": user["role"],
        "subscribed": user["subscribed"],
    })


@auth_bp.get("/me")
@jwt_required
def me():
    user = users_repo.find_by_id(g.user["uid"])
    if user is None:
        abort(404, description="User not found")
    return jsonify({
        "username": user["username"],
        "userId": user["id"],
        "role": user["role"],
        "subscribed": user["subscribed"],
    })

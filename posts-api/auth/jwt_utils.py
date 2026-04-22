import os
import jwt
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, abort, g

JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me-please-use-32-bytes-min")
JWT_ALG = "HS256"
JWT_TTL_HOURS = 8


def issue_token(user: dict) -> str:
    payload = {
        "sub": user["username"],
        "uid": user["id"],
        "role": user["role"],
        "subscribed": user.get("subscribed", False),
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_TTL_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def decode_token(token: str) -> dict:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])


def jwt_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            abort(401, description="Missing or invalid Authorization header")
        token = header[len("Bearer "):].strip()
        try:
            g.user = decode_token(token)
        except jwt.ExpiredSignatureError:
            abort(401, description="Token expired")
        except jwt.InvalidTokenError:
            abort(401, description="Invalid token")
        return fn(*args, **kwargs)
    return wrapper


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if g.user.get("role") not in roles:
                abort(403, description="Forbidden: insufficient permissions")
            return fn(*args, **kwargs)
        return wrapper
    return decorator

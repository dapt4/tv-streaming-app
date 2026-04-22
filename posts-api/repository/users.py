import bcrypt
from database.models import db, User


def _to_dict(user: User) -> dict:
    return {
        "id": user.id,
        "username": user.username,
        "password_hash": user.password_hash,
        "role": user.role,
        "subscribed": user.subscribed,
    }


def find_by_username(username: str) -> dict | None:
    user = db.session.execute(
        db.select(User).where(User.username == username)
    ).scalar_one_or_none()
    return _to_dict(user) if user else None


def find_by_id(user_id: int) -> dict | None:
    user = db.session.get(User, user_id)
    return _to_dict(user) if user else None


def verify_password(plain: str, password_hash: str) -> bool:
    return bcrypt.checkpw(plain.encode(), password_hash.encode())


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def create(username: str, password: str, role: str = "user") -> dict:
    user = User(username=username, password_hash=hash_password(password), role=role)
    db.session.add(user)
    db.session.commit()
    return _to_dict(user)


def subscribe(user_id: int, card_number: int) -> dict | None:
    user = db.session.get(User, user_id)
    if user is None:
        return None
    user.card_number = card_number
    user.subscribed = True
    db.session.commit()
    return _to_dict(user)

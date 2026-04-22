from database.models import db, Post, User


def _to_dict(post: Post, include_owner: bool = False) -> dict:
    d = {"id": post.id, "userId": post.user_id, "title": post.title, "body": post.body}
    if include_owner:
        d["owner"] = post.user.username
    return d


def with_owner(post_dict: dict | None) -> dict | None:
    if post_dict is None:
        return None
    user = db.session.get(User, post_dict["userId"])
    return {**post_dict, "owner": user.username} if user else post_dict


def find_all(user_id: int | None = None, include_owner: bool = False) -> list[dict]:
    if include_owner:
        posts = db.session.execute(
            db.select(Post).join(Post.user).order_by(Post.id)
        ).scalars().all()
        return [_to_dict(p, include_owner=True) for p in posts]

    query = db.select(Post).order_by(Post.id)
    if user_id is not None:
        query = query.where(Post.user_id == user_id)
    posts = db.session.execute(query).scalars().all()
    return [_to_dict(p) for p in posts]


def find_by_id(post_id: int) -> dict | None:
    post = db.session.get(Post, post_id)
    return _to_dict(post) if post else None


def create(user_id: int | None, title: str, body: str) -> dict:
    post = Post(user_id=user_id, title=title, body=body)
    db.session.add(post)
    db.session.commit()
    return _to_dict(post)


def replace(post_id: int, user_id: int | None, title: str, body: str) -> dict | None:
    post = db.session.get(Post, post_id)
    if post is None:
        return None
    post.user_id = user_id
    post.title = title
    post.body = body
    db.session.commit()
    return _to_dict(post)


def patch(post_id: int, fields: dict) -> dict | None:
    col_map = {"userId": "user_id", "title": "title", "body": "body"}
    updates = {col_map[k]: v for k, v in fields.items() if k in col_map}
    if not updates:
        return None

    post = db.session.get(Post, post_id)
    if post is None:
        return None
    for attr, value in updates.items():
        setattr(post, attr, value)
    db.session.commit()
    return _to_dict(post)


def delete(post_id: int) -> bool:
    post = db.session.get(Post, post_id)
    if post is None:
        return False
    db.session.delete(post)
    db.session.commit()
    return True

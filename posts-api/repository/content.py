from database.models import db, Content, Season, Favorite


def _season_dict(season: Season) -> dict:
    return {
        "id": season.id,
        "seasonNumber": season.season_number,
        "title": season.title,
        "episodeCount": season.episode_count,
    }


def _content_list_dict(c: Content, fav_ids: set[int] | None = None) -> dict:
    return {
        "id": c.id,
        "title": c.title,
        "type": c.type,
        "imageUrl": c.image_url,
        "releaseYear": c.release_year,
        "rating": c.rating,
        "isFavorite": c.id in fav_ids if fav_ids is not None else False,
    }


def _content_detail_dict(c: Content, fav_ids: set[int] | None = None) -> dict:
    d = {
        "id": c.id,
        "title": c.title,
        "synopsis": c.synopsis,
        "type": c.type,
        "imageUrl": c.image_url,
        "releaseYear": c.release_year,
        "rating": c.rating,
        "isFavorite": c.id in fav_ids if fav_ids is not None else False,
    }
    if c.type == "series":
        d["seasons"] = [_season_dict(s) for s in c.seasons]
    return d


def _user_fav_ids(user_id: int) -> set[int]:
    rows = db.session.execute(
        db.select(Favorite.content_id).where(Favorite.user_id == user_id)
    ).scalars().all()
    return set(rows)


def find_all(user_id: int, type_filter: str | None = None,
             search: str | None = None, only_favorites: bool = False) -> list[dict]:
    fav_ids = _user_fav_ids(user_id)
    query = db.select(Content).order_by(Content.id)
    if type_filter in ("movie", "series"):
        query = query.where(Content.type == type_filter)
    if search:
        query = query.where(Content.title.ilike(f"%{search}%"))
    if only_favorites:
        if not fav_ids:
            return []
        query = query.where(Content.id.in_(fav_ids))
    items = db.session.execute(query).scalars().all()
    return [_content_list_dict(c, fav_ids) for c in items]


def find_by_id(content_id: int, user_id: int) -> dict | None:
    c = db.session.get(Content, content_id)
    if c is None:
        return None
    return _content_detail_dict(c, _user_fav_ids(user_id))


def add_favorite(user_id: int, content_id: int) -> bool:
    if db.session.get(Content, content_id) is None:
        return False
    exists = db.session.get(Favorite, (user_id, content_id))
    if exists is None:
        db.session.add(Favorite(user_id=user_id, content_id=content_id))
        db.session.commit()
    return True


def remove_favorite(user_id: int, content_id: int) -> bool:
    row = db.session.get(Favorite, (user_id, content_id))
    if row is None:
        return False
    db.session.delete(row)
    db.session.commit()
    return True


def create(data: dict, seasons: list[dict] | None = None, created_by: int = 1) -> dict:
    c = Content(
        title=data["title"],
        synopsis=data.get("synopsis", ""),
        type=data["type"],
        image_url=data["imageUrl"],
        release_year=data["releaseYear"],
        rating=data.get("rating", 0.0),
        created_by=created_by,
    )
    db.session.add(c)
    db.session.flush()

    if c.type == "series" and seasons:
        for s in seasons:
            db.session.add(Season(
                content_id=c.id,
                season_number=s["seasonNumber"],
                title=s["title"],
                episode_count=s["episodeCount"],
            ))

    db.session.commit()
    return _content_detail_dict(c)


def replace(content_id: int, data: dict, seasons: list[dict] | None = None) -> dict | None:
    c = db.session.get(Content, content_id)
    if c is None:
        return None

    c.title = data["title"]
    c.synopsis = data.get("synopsis", "")
    c.type = data["type"]
    c.image_url = data["imageUrl"]
    c.release_year = data["releaseYear"]
    c.rating = data.get("rating", 0.0)

    # Replace seasons
    for s in list(c.seasons):
        db.session.delete(s)
    db.session.flush()

    if c.type == "series" and seasons:
        for s in seasons:
            db.session.add(Season(
                content_id=c.id,
                season_number=s["seasonNumber"],
                title=s["title"],
                episode_count=s["episodeCount"],
            ))

    db.session.commit()
    return _content_detail_dict(c)


def delete(content_id: int) -> bool:
    c = db.session.get(Content, content_id)
    if c is None:
        return False
    db.session.delete(c)
    db.session.commit()
    return True

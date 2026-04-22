"""Unit testing: repository functions isolated with in-memory SQLite DB,
plus JWT utilities and password hashing."""

import sys
import os
import jwt as pyjwt
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import create_app
from database.models import db, Content, Season, User
from auth.jwt_utils import issue_token, decode_token, JWT_ALG
import repository.content as repo
import repository.users as users_repo


@pytest.fixture(autouse=True)
def app_ctx():
    application = create_app(database_url="sqlite://")
    with application.app_context():
        db.create_all()
        u1 = User(id=1, username="alice", password_hash="x", role="user", subscribed=True)
        u2 = User(id=2, username="moderator", password_hash="x", role="moderator", subscribed=True)
        db.session.add_all([u1, u2])
        db.session.commit()
        yield
        db.session.remove()
        db.drop_all()


def _seed_content():
    movie = Content(id=1, title="The Matrix", synopsis="A hacker discovers reality is fake.",
                    type="movie", image_url="https://picsum.photos/seed/matrix/300/450",
                    release_year=1999, created_by=2)
    series = Content(id=2, title="Dark Tides", synopsis="A coastal town's secrets.",
                     type="series", image_url="https://picsum.photos/seed/dark-tides/300/450",
                     release_year=2022, created_by=2)
    db.session.add_all([movie, series])
    db.session.flush()
    db.session.add_all([
        Season(content_id=2, season_number=1, title="Season 1", episode_count=8),
        Season(content_id=2, season_number=2, title="Season 2", episode_count=10),
    ])
    db.session.commit()


class TestFindAll:
    def test_returns_all(self):
        _seed_content()
        result = repo.find_all(user_id=1)
        assert len(result) == 2
        assert result[0]["title"] == "The Matrix"
        assert result[1]["title"] == "Dark Tides"

    def test_returns_empty(self):
        assert repo.find_all(user_id=1) == []

    def test_filter_by_type_movie(self):
        _seed_content()
        result = repo.find_all(user_id=1, type_filter="movie")
        assert len(result) == 1
        assert result[0]["type"] == "movie"

    def test_filter_by_type_series(self):
        _seed_content()
        result = repo.find_all(user_id=1, type_filter="series")
        assert len(result) == 1
        assert result[0]["type"] == "series"

    def test_search_by_title(self):
        _seed_content()
        result = repo.find_all(user_id=1, search="matrix")
        assert len(result) == 1
        assert result[0]["title"] == "The Matrix"

    def test_search_no_match(self):
        _seed_content()
        assert repo.find_all(user_id=1, search="zzznomatch") == []

    def test_list_items_have_no_synopsis(self):
        _seed_content()
        result = repo.find_all(user_id=1)
        for item in result:
            assert "synopsis" not in item
            assert "imageUrl" in item
            assert "releaseYear" in item
            assert "rating" in item
            assert "isFavorite" in item
            assert item["isFavorite"] is False


class TestFindById:
    def test_movie_found(self):
        _seed_content()
        item = repo.find_by_id(1, user_id=1)
        assert item["title"] == "The Matrix"
        assert item["type"] == "movie"
        assert "synopsis" in item
        assert "seasons" not in item
        assert item["isFavorite"] is False

    def test_series_includes_seasons(self):
        _seed_content()
        item = repo.find_by_id(2, user_id=1)
        assert item["type"] == "series"
        assert len(item["seasons"]) == 2
        assert item["seasons"][0]["seasonNumber"] == 1
        assert item["seasons"][0]["episodeCount"] == 8

    def test_not_found(self):
        assert repo.find_by_id(999, user_id=1) is None


class TestCreate:
    def test_creates_movie(self):
        data = {"title": "New Movie", "synopsis": "A synopsis.", "type": "movie",
                 "imageUrl": "https://picsum.photos/1", "releaseYear": 2024}
        result = repo.create(data, created_by=2)
        assert result["title"] == "New Movie"
        assert result["type"] == "movie"
        assert "seasons" not in result

    def test_creates_series_with_seasons(self):
        data = {"title": "New Series", "synopsis": "A synopsis.", "type": "series",
                 "imageUrl": "https://picsum.photos/2", "releaseYear": 2023}
        seasons = [{"seasonNumber": 1, "title": "S1", "episodeCount": 8}]
        result = repo.create(data, seasons=seasons, created_by=2)
        assert result["type"] == "series"
        assert len(result["seasons"]) == 1
        assert result["seasons"][0]["episodeCount"] == 8


class TestReplace:
    def test_replaces_content(self):
        _seed_content()
        data = {"title": "Updated Movie", "synopsis": "New synopsis.", "type": "movie",
                 "imageUrl": "https://picsum.photos/3", "releaseYear": 2020}
        result = repo.replace(1, data)
        assert result["title"] == "Updated Movie"

    def test_replaces_seasons(self):
        _seed_content()
        data = {"title": "Dark Tides", "synopsis": "Updated.", "type": "series",
                 "imageUrl": "https://picsum.photos/4", "releaseYear": 2022}
        new_seasons = [{"seasonNumber": 1, "title": "Reboot S1", "episodeCount": 6}]
        result = repo.replace(2, data, seasons=new_seasons)
        assert len(result["seasons"]) == 1
        assert result["seasons"][0]["title"] == "Reboot S1"

    def test_returns_none_when_missing(self):
        assert repo.replace(999, {}) is None


class TestDelete:
    def test_deletes_and_returns_true(self):
        _seed_content()
        assert repo.delete(1) is True
        assert repo.find_by_id(1, user_id=1) is None

    def test_cascades_seasons(self):
        _seed_content()
        assert repo.delete(2) is True
        assert db.session.query(Season).filter_by(content_id=2).count() == 0

    def test_returns_false_when_missing(self):
        assert repo.delete(999) is False


class TestSubscription:
    def test_subscribe_sets_fields(self):
        result = users_repo.subscribe(1, 123456)
        assert result["subscribed"] is True

    def test_subscribe_returns_none_for_unknown_user(self):
        assert users_repo.subscribe(999, 123456) is None


class TestJWT:
    def test_issue_and_decode_roundtrip(self):
        token = issue_token({"id": 1, "username": "alice", "role": "user", "subscribed": True})
        payload = decode_token(token)
        assert payload["sub"] == "alice"
        assert payload["uid"] == 1
        assert payload["role"] == "user"
        assert "exp" in payload

    def test_decode_rejects_bad_signature(self):
        token = pyjwt.encode({"sub": "x"}, "other-secret", algorithm=JWT_ALG)
        with pytest.raises(pyjwt.InvalidTokenError):
            decode_token(token)


class TestPasswordHashing:
    def test_hash_and_verify(self):
        h = users_repo.hash_password("s3cret!")
        assert users_repo.verify_password("s3cret!", h) is True
        assert users_repo.verify_password("wrong", h) is False

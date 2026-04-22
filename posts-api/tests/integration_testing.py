"""Integration testing: routes + repository working together with in-memory SQLite."""

import sys
import os
import json
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import create_app
from database.models import db, Content, Season, User
from auth.jwt_utils import issue_token


@pytest.fixture(autouse=True)
def app_ctx():
    application = create_app(database_url="sqlite://")
    application.config["TESTING"] = True
    with application.app_context():
        db.create_all()
        u1 = User(id=1, username="alice", password_hash="x", role="user", subscribed=True)
        u2 = User(id=99, username="mod", password_hash="x", role="moderator", subscribed=True)
        db.session.add_all([u1, u2])
        db.session.commit()

        c1 = Content(id=1, title="The Matrix", synopsis="A hacker discovers reality is fake.",
                     type="movie", image_url="https://picsum.photos/seed/matrix/300/450",
                     release_year=1999, created_by=99)
        c2 = Content(id=2, title="Dark Tides", synopsis="A coastal town's secrets.",
                     type="series", image_url="https://picsum.photos/seed/dark-tides/300/450",
                     release_year=2022, created_by=99)
        db.session.add_all([c1, c2])
        db.session.flush()
        db.session.add(Season(content_id=2, season_number=1, title="The Disappearance", episode_count=8))
        db.session.commit()
        yield application
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app_ctx):
    with app_ctx.test_client() as c:
        yield c


@pytest.fixture
def auth_header():
    token = issue_token({"id": 1, "username": "alice", "role": "user", "subscribed": True})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def mod_header():
    token = issue_token({"id": 99, "username": "mod", "role": "moderator", "subscribed": True})
    return {"Authorization": f"Bearer {token}"}


def test_list_content(client, auth_header):
    resp = client.get("/content", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data) == 2
    assert data[0]["title"] == "The Matrix"


def test_filter_by_type(client, auth_header):
    resp = client.get("/content?type=movie", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data) == 1
    assert data[0]["type"] == "movie"


def test_search_content(client, auth_header):
    resp = client.get("/content?search=matrix", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data) == 1
    assert data[0]["title"] == "The Matrix"


def test_get_movie_detail(client, auth_header):
    resp = client.get("/content/1", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["title"] == "The Matrix"
    assert data["synopsis"] == "A hacker discovers reality is fake."
    assert "seasons" not in data


def test_get_series_detail_includes_seasons(client, auth_header):
    resp = client.get("/content/2", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["type"] == "series"
    assert len(data["seasons"]) == 1
    assert data["seasons"][0]["episodeCount"] == 8


def test_get_content_not_found(client, auth_header):
    resp = client.get("/content/999", headers=auth_header)
    assert resp.status_code == 404


def test_create_movie_moderator(client, mod_header):
    payload = {"title": "New Film", "synopsis": "About something.", "type": "movie",
               "imageUrl": "https://picsum.photos/1", "releaseYear": 2024}
    resp = client.post("/content", data=json.dumps(payload),
                       content_type="application/json", headers=mod_header)
    assert resp.status_code == 201
    assert resp.get_json()["title"] == "New Film"


def test_create_series_with_seasons(client, mod_header):
    payload = {
        "title": "New Series", "synopsis": "About something.", "type": "series",
        "imageUrl": "https://picsum.photos/2", "releaseYear": 2023,
        "seasons": [{"seasonNumber": 1, "title": "S1", "episodeCount": 8}],
    }
    resp = client.post("/content", data=json.dumps(payload),
                       content_type="application/json", headers=mod_header)
    assert resp.status_code == 201
    data = resp.get_json()
    assert len(data["seasons"]) == 1


def test_create_content_requires_moderator(client, auth_header):
    payload = {"title": "X", "synopsis": "Y", "type": "movie",
               "imageUrl": "https://picsum.photos/3", "releaseYear": 2020}
    resp = client.post("/content", data=json.dumps(payload),
                       content_type="application/json", headers=auth_header)
    assert resp.status_code == 403


def test_update_content(client, mod_header):
    payload = {"title": "Matrix Updated", "synopsis": "Updated.", "type": "movie",
               "imageUrl": "https://picsum.photos/4", "releaseYear": 1999}
    resp = client.put("/content/1", data=json.dumps(payload),
                      content_type="application/json", headers=mod_header)
    assert resp.status_code == 200
    assert resp.get_json()["title"] == "Matrix Updated"


def test_delete_content_moderator(client, mod_header):
    resp = client.delete("/content/1", headers=mod_header)
    assert resp.status_code == 204


def test_delete_content_not_found(client, mod_header):
    resp = client.delete("/content/999", headers=mod_header)
    assert resp.status_code == 404


def test_delete_requires_moderator(client, auth_header):
    resp = client.delete("/content/1", headers=auth_header)
    assert resp.status_code == 403


def test_subscribe_endpoint(client, auth_header):
    resp = client.post("/auth/subscribe",
                       data=json.dumps({"cardNumber": 123456}),
                       content_type="application/json",
                       headers=auth_header)
    assert resp.status_code == 200
    assert resp.get_json()["subscribed"] is True


def test_subscribe_invalid_card(client, auth_header):
    resp = client.post("/auth/subscribe",
                       data=json.dumps({"cardNumber": 99}),
                       content_type="application/json",
                       headers=auth_header)
    assert resp.status_code == 400


def test_me_endpoint(client, auth_header):
    resp = client.get("/auth/me", headers=auth_header)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["username"] == "alice"
    assert "subscribed" in data


def test_login_includes_subscribed(client):
    from repository.users import hash_password
    u = db.session.get(User, 1)
    u.password_hash = hash_password("secret")
    db.session.commit()
    resp = client.post("/auth/login",
                       data=json.dumps({"username": "alice", "password": "secret"}),
                       content_type="application/json")
    assert resp.status_code == 200
    assert "subscribed" in resp.get_json()

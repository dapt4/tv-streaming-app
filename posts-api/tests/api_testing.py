"""API testing: HTTP contract for /content and /auth endpoints.
Repository is mocked to isolate HTTP behavior."""

import sys
import os
import json
import pytest
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import create_app
from auth.jwt_utils import issue_token

MOVIE_LIST = {"id": 1, "title": "The Matrix", "type": "movie",
              "imageUrl": "https://picsum.photos/seed/matrix/300/450", "releaseYear": 1999}
MOVIE_DETAIL = {**MOVIE_LIST, "synopsis": "A hacker discovers reality is fake."}
SERIES_LIST = {"id": 2, "title": "Dark Tides", "type": "series",
               "imageUrl": "https://picsum.photos/seed/dark-tides/300/450", "releaseYear": 2022}
SERIES_DETAIL = {
    **SERIES_LIST, "synopsis": "A coastal town's secrets.",
    "seasons": [{"id": 1, "seasonNumber": 1, "title": "The Disappearance", "episodeCount": 8}],
}


@pytest.fixture
def client():
    app = create_app(database_url="sqlite://")
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


@pytest.fixture
def auth_header():
    token = issue_token({"id": 1, "username": "alice", "role": "user", "subscribed": True})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def mod_header():
    token = issue_token({"id": 99, "username": "mod", "role": "moderator", "subscribed": True})
    return {"Authorization": f"Bearer {token}"}


class TestAuthProtection:
    def test_missing_token_returns_401(self, client):
        resp = client.get("/content")
        assert resp.status_code == 401

    def test_invalid_token_returns_401(self, client):
        resp = client.get("/content", headers={"Authorization": "Bearer nope"})
        assert resp.status_code == 401


class TestListContent:
    def test_returns_list(self, client, auth_header):
        with patch("repository.content.find_all", return_value=[MOVIE_LIST, SERIES_LIST]):
            resp = client.get("/content", headers=auth_header)
        assert resp.status_code == 200
        assert resp.get_json() == [MOVIE_LIST, SERIES_LIST]

    def test_returns_empty_list(self, client, auth_header):
        with patch("repository.content.find_all", return_value=[]):
            resp = client.get("/content", headers=auth_header)
        assert resp.status_code == 200
        assert resp.get_json() == []

    def test_invalid_type_filter_returns_400(self, client, auth_header):
        resp = client.get("/content?type=invalid", headers=auth_header)
        assert resp.status_code == 400


class TestGetContent:
    def test_movie_found(self, client, auth_header):
        with patch("repository.content.find_by_id", return_value=MOVIE_DETAIL):
            resp = client.get("/content/1", headers=auth_header)
        assert resp.status_code == 200
        assert resp.get_json() == MOVIE_DETAIL

    def test_series_has_seasons(self, client, auth_header):
        with patch("repository.content.find_by_id", return_value=SERIES_DETAIL):
            resp = client.get("/content/2", headers=auth_header)
        assert resp.status_code == 200
        data = resp.get_json()
        assert len(data["seasons"]) == 1

    def test_not_found(self, client, auth_header):
        with patch("repository.content.find_by_id", return_value=None):
            resp = client.get("/content/999", headers=auth_header)
        assert resp.status_code == 404

    def test_non_integer_id_returns_404(self, client, auth_header):
        resp = client.get("/content/abc", headers=auth_header)
        assert resp.status_code == 404


class TestCreateContent:
    def test_moderator_creates_movie(self, client, mod_header):
        with patch("repository.content.create", return_value=MOVIE_DETAIL) as mock_create:
            resp = client.post(
                "/content",
                data=json.dumps({"title": "The Matrix", "synopsis": "...", "type": "movie",
                                  "imageUrl": "https://picsum.photos/1", "releaseYear": 1999}),
                content_type="application/json",
                headers=mod_header,
            )
        assert resp.status_code == 201
        mock_create.assert_called_once()

    def test_user_cannot_create(self, client, auth_header):
        resp = client.post(
            "/content",
            data=json.dumps({"title": "X", "synopsis": "Y", "type": "movie",
                              "imageUrl": "https://picsum.photos/2", "releaseYear": 2020}),
            content_type="application/json",
            headers=auth_header,
        )
        assert resp.status_code == 403

    def test_missing_title_returns_400(self, client, mod_header):
        resp = client.post(
            "/content",
            data=json.dumps({"synopsis": "Y", "type": "movie",
                              "imageUrl": "https://picsum.photos/3", "releaseYear": 2020}),
            content_type="application/json",
            headers=mod_header,
        )
        assert resp.status_code == 400

    def test_invalid_type_returns_400(self, client, mod_header):
        resp = client.post(
            "/content",
            data=json.dumps({"title": "X", "synopsis": "Y", "type": "documentary",
                              "imageUrl": "https://picsum.photos/4", "releaseYear": 2020}),
            content_type="application/json",
            headers=mod_header,
        )
        assert resp.status_code == 400

    def test_missing_image_returns_400(self, client, mod_header):
        resp = client.post(
            "/content",
            data=json.dumps({"title": "X", "synopsis": "Y", "type": "movie", "releaseYear": 2020}),
            content_type="application/json",
            headers=mod_header,
        )
        assert resp.status_code == 400


class TestUpdateContent:
    def test_moderator_updates(self, client, mod_header):
        updated = {**MOVIE_DETAIL, "title": "Updated"}
        with patch("repository.content.find_by_id", return_value=MOVIE_DETAIL), \
             patch("repository.content.replace", return_value=updated):
            resp = client.put(
                "/content/1",
                data=json.dumps({"title": "Updated", "synopsis": "...", "type": "movie",
                                  "imageUrl": "https://picsum.photos/1", "releaseYear": 1999}),
                content_type="application/json",
                headers=mod_header,
            )
        assert resp.status_code == 200
        assert resp.get_json()["title"] == "Updated"

    def test_not_found_returns_404(self, client, mod_header):
        with patch("repository.content.find_by_id", return_value=None):
            resp = client.put(
                "/content/999",
                data=json.dumps({"title": "X", "synopsis": "Y", "type": "movie",
                                  "imageUrl": "https://picsum.photos/5", "releaseYear": 2020}),
                content_type="application/json",
                headers=mod_header,
            )
        assert resp.status_code == 404


class TestDeleteContent:
    def test_moderator_deletes(self, client, mod_header):
        with patch("repository.content.delete", return_value=True):
            resp = client.delete("/content/1", headers=mod_header)
        assert resp.status_code == 204

    def test_not_found_returns_404(self, client, mod_header):
        with patch("repository.content.delete", return_value=False):
            resp = client.delete("/content/999", headers=mod_header)
        assert resp.status_code == 404

    def test_user_cannot_delete(self, client, auth_header):
        resp = client.delete("/content/1", headers=auth_header)
        assert resp.status_code == 403


class TestSubscribe:
    def test_valid_card(self, client, auth_header):
        user_data = {"id": 1, "username": "alice", "role": "user", "subscribed": True}
        with patch("repository.users.subscribe", return_value=user_data):
            resp = client.post(
                "/auth/subscribe",
                data=json.dumps({"cardNumber": 123456}),
                content_type="application/json",
                headers=auth_header,
            )
        assert resp.status_code == 200
        assert resp.get_json()["subscribed"] is True

    def test_invalid_card_too_short(self, client, auth_header):
        resp = client.post(
            "/auth/subscribe",
            data=json.dumps({"cardNumber": 999}),
            content_type="application/json",
            headers=auth_header,
        )
        assert resp.status_code == 400

    def test_invalid_card_string(self, client, auth_header):
        resp = client.post(
            "/auth/subscribe",
            data=json.dumps({"cardNumber": "123456"}),
            content_type="application/json",
            headers=auth_header,
        )
        assert resp.status_code == 400

    def test_requires_auth(self, client):
        resp = client.post(
            "/auth/subscribe",
            data=json.dumps({"cardNumber": 123456}),
            content_type="application/json",
        )
        assert resp.status_code == 401


class TestMe:
    def test_returns_user_info(self, client, auth_header):
        user_data = {"id": 1, "username": "alice", "role": "user", "subscribed": True}
        with patch("repository.users.find_by_id", return_value=user_data):
            resp = client.get("/auth/me", headers=auth_header)
        assert resp.status_code == 200
        data = resp.get_json()
        assert data["username"] == "alice"
        assert "subscribed" in data

    def test_requires_auth(self, client):
        resp = client.get("/auth/me")
        assert resp.status_code == 401


class TestAuthLogin:
    def test_login_includes_subscribed(self, client):
        user = {"id": 1, "username": "alice", "password_hash": "hash",
                "role": "user", "subscribed": True}
        with patch("repository.users.find_by_username", return_value=user), \
             patch("repository.users.verify_password", return_value=True):
            resp = client.post(
                "/auth/login",
                data=json.dumps({"username": "alice", "password": "secret"}),
                content_type="application/json",
            )
        assert resp.status_code == 200
        body = resp.get_json()
        assert "subscribed" in body
        assert body["subscribed"] is True

    def test_login_bad_password(self, client):
        user = {"id": 1, "username": "alice", "password_hash": "hash",
                "role": "user", "subscribed": True}
        with patch("repository.users.find_by_username", return_value=user), \
             patch("repository.users.verify_password", return_value=False):
            resp = client.post(
                "/auth/login",
                data=json.dumps({"username": "alice", "password": "wrong"}),
                content_type="application/json",
            )
        assert resp.status_code == 401

    def test_login_missing_fields(self, client):
        resp = client.post(
            "/auth/login",
            data=json.dumps({"username": "alice"}),
            content_type="application/json",
        )
        assert resp.status_code == 400

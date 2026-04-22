from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.Text, nullable=False, unique=True)
    password_hash = db.Column(db.Text, nullable=False)
    role = db.Column(db.Text, nullable=False, server_default="user")
    card_number = db.Column(db.Integer, nullable=True)
    subscribed = db.Column(db.Boolean, nullable=False, server_default="false")


class Content(db.Model):
    __tablename__ = "content"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.Text, nullable=False)
    synopsis = db.Column(db.Text, nullable=False, server_default="")
    type = db.Column(db.Text, nullable=False)
    image_url = db.Column(db.Text, nullable=False)
    release_year = db.Column(db.Integer, nullable=False)
    rating = db.Column(db.Float, nullable=False, server_default="0")
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    seasons = db.relationship("Season", back_populates="content",
                              cascade="all, delete-orphan", order_by="Season.season_number")


class Favorite(db.Model):
    __tablename__ = "favorites"

    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    content_id = db.Column(db.Integer, db.ForeignKey("content.id", ondelete="CASCADE"), primary_key=True)


class Season(db.Model):
    __tablename__ = "seasons"

    id = db.Column(db.Integer, primary_key=True)
    content_id = db.Column(db.Integer, db.ForeignKey("content.id", ondelete="CASCADE"), nullable=False)
    season_number = db.Column(db.Integer, nullable=False)
    title = db.Column(db.Text, nullable=False)
    episode_count = db.Column(db.Integer, nullable=False)

    content = db.relationship("Content", back_populates="seasons")

    __table_args__ = (
        db.UniqueConstraint("content_id", "season_number", name="uq_content_season"),
    )

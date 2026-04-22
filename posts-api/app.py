from flask import Flask, jsonify
from flask_cors import CORS
from database.connection import DB_URL
from database.models import db


def create_app(database_url: str | None = None):
    application = Flask(__name__)
    CORS(application)

    application.config["SQLALCHEMY_DATABASE_URI"] = database_url or DB_URL
    db.init_app(application)

    from routes.content import content_bp
    from routes.auth import auth_bp

    application.register_blueprint(content_bp)
    application.register_blueprint(auth_bp)

    @application.errorhandler(400)
    @application.errorhandler(401)
    @application.errorhandler(403)
    @application.errorhandler(404)
    @application.errorhandler(409)
    def http_error(e):
        return jsonify(error=e.description), e.code

    return application


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)

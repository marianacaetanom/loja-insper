import os
import secrets

import cloudinary
from flask_cors import CORS


def configurar_app(app):
    CORS(
        app, origins=["http://loja-insper-frontend.s3-website.us-east-2.amazonaws.com"]
    )

    app.config.from_mapping(
        SECRET_KEY=os.getenv("SECRET_KEY") or secrets.token_hex(32),
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.getenv("SESSION_COOKIE_SECURE") == "true",
        JSON_SORT_KEYS=False,
    )

    app.config.update(
        MAIL_SERVER=os.environ.get("MAIL_SERVER"),
        MAIL_PORT=int(os.environ["MAIL_PORT"]) if os.environ.get("MAIL_PORT") else None,
        MAIL_USE_TLS=(os.environ.get("MAIL_USE_TLS", "false").lower() == "true"),
        MAIL_USERNAME=os.environ.get("MAIL_USERNAME"),
        MAIL_PASSWORD=os.environ.get("MAIL_PASSWORD"),
        MAIL_DEFAULT_SENDER=os.environ.get("MAIL_DEFAULT_SENDER"),
        EMAIL_HOST=os.getenv("EMAIL_HOST"),
        EMAIL_PORT=int(os.getenv("EMAIL_PORT", "465")),
        EMAIL_USER=os.getenv("EMAIL_USER"),
        EMAIL_PASS=os.getenv("EMAIL_PASS"),
    )

    cloudinary.config(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    )

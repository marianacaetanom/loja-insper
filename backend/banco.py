import os

from flask import current_app, g
from pymongo import MongoClient
from pymongo.errors import PyMongoError


def nome_banco():
    return os.getenv("MONGO_DBNAME") or os.getenv("MONGO_DB_NAME") or "loja"


def get_db():
    if "db" not in g:
        try:
            g.mongo = MongoClient(os.getenv("MONGO_URI"), serverSelectionTimeoutMS=5000)
            g.mongo.admin.command("ping")
            g.db = g.mongo[nome_banco()]
        except PyMongoError:
            current_app.logger.error("Falha na conexão com o MongoDB")
            g.db = None
    return g.db


def fechar_db(error=None):
    client = g.pop("mongo", None)
    if client is not None:
        client.close()

import secrets

import click
from flask import Blueprint, current_app, jsonify, request, session
from flask.cli import with_appcontext
from pymongo.errors import PyMongoError
from werkzeug.security import check_password_hash, generate_password_hash

from banco import get_db
from controller import listar_sugestoes, processa_sugestao

sugestao_bp = Blueprint("sugestao", __name__)
ADMIN_EMAIL = "joao.silva@insper.edu.br"


@click.command("configurar-admin")
@click.password_option(prompt="Senha do administrador", confirmation_prompt=True)
@with_appcontext
def configurar_admin(password):
    """Define a senha da conta administrativa da loja."""
    if len(password) < 12:
        raise click.ClickException("Use pelo menos 12 caracteres.")
    db = get_db()
    if db is None:
        raise click.ClickException("MongoDB indisponível. Confira MONGO_URI.")
    db.administradores.update_one(
        {"_id": ADMIN_EMAIL},
        {
            "$set": {
                "senha_hash": generate_password_hash(password),
                "versao": secrets.token_hex(16),
            }
        },
        upsert=True,
    )
    click.echo(f"Senha configurada para {ADMIN_EMAIL}.")


@sugestao_bp.errorhandler(PyMongoError)
def erro_banco(_error):
    current_app.logger.error("Falha no MongoDB ao acessar sugestões")
    return {"error": "Serviço temporariamente indisponível."}, 503


@sugestao_bp.after_request
def nao_armazenar(response):
    response.cache_control.no_store = True
    return response


@sugestao_bp.route("/sessao", methods=["POST", "DELETE"])
def sessao_admin():
    session.pop("admin_versao", None)
    if request.method == "DELETE":
        return "", 204
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict) or not isinstance(dados.get("password"), str):
        return {"error": "Credenciais inválidas."}, 400
    db = get_db()
    if db is None:
        return erro_banco(None)
    admin = db.administradores.find_one({"_id": ADMIN_EMAIL})
    if not admin:
        return {"error": "A senha administrativa ainda não foi configurada."}, 503
    if dados.get("email") != ADMIN_EMAIL or not check_password_hash(
        admin["senha_hash"], dados["password"]
    ):
        return {"error": "E-mail ou senha incorretos."}, 401
    session.clear()
    session["admin_versao"] = admin["versao"]
    return "", 204


@sugestao_bp.get("")
def consultar():
    versao = session.get("admin_versao")
    if not versao:
        return {"error": "Entre como administrador."}, 401
    db = get_db()
    if db is None:
        return erro_banco(None)
    if not db.administradores.find_one(
        {"_id": ADMIN_EMAIL, "versao": versao}, {"_id": 1}
    ):
        return {"error": "Sessão expirada."}, 401
    return jsonify(listar_sugestoes(db))


@sugestao_bp.post("")
def enviar():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {"error": "JSON inválido"}, 400
    db = get_db()
    if db is None:
        return erro_banco(None)
    return processa_sugestao(db, data)

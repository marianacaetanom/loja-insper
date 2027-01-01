import secrets

from bson import ObjectId
from flask import Blueprint, g, request, session
from pymongo.errors import PyMongoError
from werkzeug.security import check_password_hash, generate_password_hash

from banco import get_db
from services.services_auth import ADMIN_EMAIL, autenticar_usuario, valida_informacoes

contas_bp = Blueprint("contas", __name__)


@contas_bp.after_request
def sem_cache(response):
    response.cache_control.no_store = True
    return response


@contas_bp.errorhandler(PyMongoError)
def indisponivel(_error=None):
    return {"erro": "Serviço de contas indisponível."}, 503


def perfil(user):
    primeiro, _, ultimo = user["nome"].partition(" ")
    return {
        "_id": str(user["_id"]),
        "email": user["email"],
        "nome": user["nome"],
        "firstName": user.get("firstName", primeiro),
        "lastName": user.get("lastName", ultimo),
        "isAdmin": False,
    }


def nomes(data):
    partes = []
    for campo in ("firstName", "lastName"):
        valor = data.get(campo)
        if (
            not isinstance(valor, str)
            or not valor.strip()
            or "@" in valor
            or len(valor) > 100
        ):
            return None
        partes.append(" ".join(valor.split()))
    return partes


@contas_bp.before_request
def preparar():
    g.data = request.get_json(silent=True) if request.method != "GET" else {}
    if not isinstance(g.data, dict):
        return {"erro": "Dados inválidos."}, 400
    if get_db() is None:
        return indisponivel()
    if request.endpoint in ("contas.login", "contas.cadastro"):
        email, senha = g.data.get("email"), g.data.get("password")
        if not isinstance(email, str) or not isinstance(senha, str) or not senha:
            return {"erro": "Informe e-mail e senha."}, 400
        g.email = email.strip().lower()
        return
    if request.method == "GET" and session.get("admin_versao"):
        if get_db().administradores.find_one(
            {"_id": ADMIN_EMAIL, "versao": session["admin_versao"]}
        ):
            return {"isAdmin": True, "email": ADMIN_EMAIL}
        return {"erro": "Sessão expirada."}, 401
    uid = session.get("user_id")
    if not uid or not ObjectId.is_valid(uid):
        return {"erro": "Entre novamente."}, 401
    g.filtro = {"_id": ObjectId(uid), "versao": session.get("versao")}
    g.user = get_db().users.find_one(g.filtro)
    if not g.user:
        return {"erro": "Entre novamente."}, 401


@contas_bp.post("/sessao")
def login():
    user, erro = autenticar_usuario(get_db(), g.email, g.data["password"])
    if erro:
        return {"erro": "E-mail ou senha incorretos."}, 401
    session.clear()
    session.update(user_id=str(user["_id"]), versao=user.get("versao"))
    return perfil(user)


@contas_bp.get("/sessao")
def sessao():
    return perfil(g.user)


@contas_bp.post("")
def cadastro():
    partes = nomes(g.data)
    if not partes:
        return {"erro": "Informe nome e sobrenome."}, 400
    _, erro = valida_informacoes(
        get_db(),
        " ".join(partes),
        g.email,
        g.data["password"],
        first_name=partes[0],
        last_name=partes[1],
    )
    if erro:
        return {"erro": erro}, 409 if erro == "Usuário já cadastrado." else 400
    return "", 201


@contas_bp.patch("")
def atualizar():
    partes = nomes(g.data)
    if not partes:
        return {"erro": "Informe nome e sobrenome."}, 400
    campos = {"firstName": partes[0], "lastName": partes[1], "nome": " ".join(partes)}
    if not get_db().users.update_one(g.filtro, {"$set": campos}).matched_count:
        return {"erro": "Entre novamente."}, 401
    return perfil(g.user | campos)


@contas_bp.post("/senha")
def senha():
    data = g.data
    user = g.user
    atual, nova = data.get("currentPassword"), data.get("password")
    if not isinstance(atual, str) or not check_password_hash(user["senha_hash"], atual):
        return {"erro": "Senha atual incorreta."}, 403
    if not isinstance(nova, str) or len(nova) < 8:
        return {"erro": "Use pelo menos 8 caracteres."}, 400
    versao = secrets.token_hex(16)
    if (
        not get_db()
        .users.update_one(
            g.filtro,
            {"$set": {"senha_hash": generate_password_hash(nova), "versao": versao}},
        )
        .matched_count
    ):
        return {"erro": "Entre novamente."}, 401
    session["versao"] = versao
    return "", 204

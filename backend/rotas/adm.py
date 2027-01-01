import logging

import cloudinary.uploader
from bson.errors import InvalidId
from bson.objectid import ObjectId
from flask import Blueprint, jsonify, request

from banco import get_db
from services.services_adm import (
    atualizar_produto,
    buscar_dashboard_admin,
    buscar_reservas,
    campos_produto,
    criar_produto,
    validar_produto,
    validar_produto_edicao,
)

adm_bp = Blueprint("admin", __name__)


def produto_para_json(produto):
    return {
        "titulo": produto.get("titulo") or produto.get("nome"),
        "descricao": produto.get("descricao"),
        "quantidade": produto.get("quantidade"),
        "cor": produto.get("cor"),
        "valor": produto.get("valor"),
        "desconto": produto.get("desconto"),
        "tamanho": produto.get("tamanho"),
    }


@adm_bp.route("/cadastro/produto", methods=["POST"])
@adm_bp.route("/produto", methods=["POST"])
def cadastro_de_produtos():
    data, error = validar_produto(request)

    if error:
        return error

    result = cloudinary.uploader.upload(data["file"])

    produto = criar_produto({**data, "image_url": result["secure_url"]})

    return {"msg": "Produto criado", "produto": produto}


@adm_bp.route("/admin/produtos", methods=["GET"])
def listar_produtos_admin():
    try:
        db = get_db()
        produtos = list(db.produtos.find())
        return [produto_para_json(produto) for produto in produtos]
    except Exception:
        logging.getLogger(__name__).exception("Falha em rotas/adm")
        return {"erro": "Erro ao listar produtos"}, 500


@adm_bp.route("/admin/produtos/<produto_id>", methods=["GET"])
def visualizar_produto_admin(produto_id):
    try:
        db = get_db()
        try:
            obj_id = ObjectId(produto_id)
        except (InvalidId, TypeError):
            return {"erro": "ID de produto inválido"}, 404

        produto = db.produtos.find_one({"_id": obj_id})

        if not produto:
            return {"erro": "Produto não encontrado"}, 404

        return produto_para_json(produto)
    except Exception:
        logging.getLogger(__name__).exception("Falha em rotas/adm")
        return {"erro": "Erro ao consultar produto"}, 500


@adm_bp.route("/admin/dashboard", methods=["GET"])
def dashboard_admin():
    try:
        db = get_db()
        return buscar_dashboard_admin(db)
    except Exception:
        logging.getLogger(__name__).exception("Falha em rotas/adm")
        return {"erro": "Erro ao carregar dashboard"}, 500


@adm_bp.route("/produto/<produto_id>", methods=["PUT"])
def editar_produto(produto_id):
    data, error = validar_produto_edicao(request)

    if error:
        return error

    db = get_db()

    try:
        obj_id = ObjectId(produto_id)
    except (InvalidId, TypeError):
        return {"error": "Produto não encontrado"}, 404

    update_data = campos_produto(data)
    update_data["titulo"] = data["nome"]

    if data.get("file"):
        result = cloudinary.uploader.upload(data["file"])
        update_data["image_url"] = result["secure_url"]

    produto_atualizado = atualizar_produto(db, obj_id, update_data)
    if produto_atualizado is None:
        return {"error": "Produto não encontrado"}, 404

    return {"msg": "Produto atualizado", "produto": produto_atualizado}, 200


@adm_bp.route("/produto/<produto_id>", methods=["DELETE"])
def deletar_produto(produto_id):
    db = get_db()

    try:
        obj_id = ObjectId(produto_id)
    except (InvalidId, TypeError):
        return {"error": "Produto não encontrado"}, 404

    resultado = db.produtos.delete_one({"_id": obj_id})

    if resultado.deleted_count == 0:
        return {"error": "Produto não encontrado"}, 404

    return {"msg": "Produto deletado com sucesso"}, 200


@adm_bp.route("/reservas", methods=["GET"])
def listar_reservas():
    db = get_db()

    status = request.args.get("status")
    return jsonify(buscar_reservas(db, status)), 200

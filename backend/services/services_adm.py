import logging
from datetime import UTC, datetime, timedelta

from banco import get_db
from services.reservas import serializar_reserva


def gerar_sku(nome, cor, tamanho):
    return f"{nome[:3].upper()}-{cor[:3].upper()}-{tamanho.upper()}"


def validar_produto(request):
    return _validar_produto(request, imagem_obrigatoria=True)


def validar_produto_edicao(request):
    return _validar_produto(request, imagem_obrigatoria=False)


def _validar_produto(request, *, imagem_obrigatoria):
    nome = request.form.get("titulo", "").strip()
    descricao = request.form.get("descricao", "").strip()
    cor = request.form.get("cor", "").strip()
    tamanho = request.form.get("tamanho", "").strip()

    valor = request.form.get("valor", "")
    quantidade = request.form.get("quantidade", "")
    desconto = request.form.get("desconto", "")

    if not nome or not descricao or not cor or not tamanho:
        return None, ({"error": "Campos obrigatórios faltando"}, 400)

    file = request.files.get("image")
    if imagem_obrigatoria and file is None:
        return None, ({"error": "Imagem obrigatória"}, 400)

    if imagem_obrigatoria and file.filename == "":
        return None, ({"error": "Arquivo inválido"}, 400)

    try:
        valor = float(valor)
        quantidade = int(quantidade)
        desconto = float(desconto)
    except (TypeError, ValueError):
        return None, ({"error": "Dados numéricos inválidos"}, 400)

    if valor <= 0:
        return None, ({"error": "Preço inválido"}, 400)

    if quantidade < 0:
        return None, ({"error": "Quantidade inválida"}, 400)

    if desconto < 0 or desconto > 100:
        return None, ({"error": "Desconto inválido"}, 400)

    sku = gerar_sku(nome, cor, tamanho)

    return {
        "nome": nome,
        "descricao": descricao,
        "cor": cor,
        "tamanho": tamanho,
        "valor": valor,
        "quantidade": quantidade,
        "desconto": desconto,
        "sku": sku,
        "file": file,
    }, None


def buscar_dashboard_admin(db, limite_estoque_baixo=5):
    agora = datetime.now(UTC).replace(tzinfo=None)
    inicio = datetime(agora.year, agora.month, agora.day)
    fim = inicio + timedelta(days=1)

    reservas_hoje = list(
        db.reservas.find({"data_reserva": {"$gte": inicio, "$lt": fim}})
    )

    produtos_vendidos = sum(reserva.get("quantidade", 0) for reserva in reservas_hoje)
    quantidade_reservas_hoje = len(reservas_hoje)
    produtos_estoque_baixo = db.produtos.count_documents(
        {"quantidade": {"$lte": limite_estoque_baixo}}
    )

    return {
        "produtos_vendidos": produtos_vendidos,
        "produtos_estoque_baixo": produtos_estoque_baixo,
        "reservas_hoje": quantidade_reservas_hoje,
    }


def campos_produto(data):
    return {
        "nome": data["nome"],
        "descricao": data["descricao"],
        "valor": data["valor"],
        "desconto": data["desconto"],
        "valor_final": data["valor"] - (data["valor"] * data["desconto"] / 100),
        "quantidade": data["quantidade"],
        "cor": data["cor"],
        "tamanho": data["tamanho"],
        "sku": data["sku"],
    }


def atualizar_produto(db, produto_id, campos):
    filtro = {"_id": produto_id}
    resultado = db.produtos.update_one(filtro, {"$set": campos})
    if not resultado.matched_count:
        return None
    produto = db.produtos.find_one(filtro)
    if produto:
        produto["_id"] = str(produto["_id"])
    return produto


def criar_produto(data):
    db = get_db()
    produto = {
        **campos_produto(data),
        "image_url": data["image_url"],
        "created_at": datetime.now(UTC).replace(tzinfo=None),
    }

    try:
        result = db.produtos.insert_one(produto)

        return {"id": str(result.inserted_id), "sku": produto["sku"]}

    except Exception:
        logging.getLogger(__name__).exception("Falha em services/services_adm")
        return {"error": "Erro ao salvar produto"}


def buscar_reservas(db, status=None):
    filtro = {}

    if status:
        filtro["status"] = status

    reservas = list(db.reservas.find(filtro))

    resultado = []

    for reserva in reservas:
        usuario_id = reserva.get("usuario_id", reserva.get("user_id"))
        produto_id = reserva.get("produto_id")

        usuario = db.users.find_one({"_id": usuario_id})
        produto = db.produtos.find_one({"_id": produto_id})

        reserva = serializar_reserva(reserva)
        if usuario:
            usuario["_id"] = str(usuario["_id"])
            reserva["usuario"] = {
                "id": usuario["_id"],
                "nome": usuario.get("nome"),
                "email": usuario.get("email"),
            }
        else:
            reserva["usuario"] = None

        if produto:
            produto["_id"] = str(produto["_id"])
            reserva["produto"] = {
                "id": produto["_id"],
                "titulo": produto.get("titulo") or produto.get("nome"),
                "valor": produto.get("valor"),
            }
        else:
            reserva["produto"] = None

        resultado.append(reserva)

    return resultado

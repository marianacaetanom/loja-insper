import logging
import os
from datetime import UTC, datetime


def processa_sugestao(db, data):
    message = data.get("message")
    if not isinstance(message, str) or not message.strip():
        return {"error": "Mensagem é obrigatória"}, 400
    if len(message) > 1000:
        return {"error": "Mensagem deve ter no máximo 1000 caracteres"}, 400
    author = data.get("author", "Nome não informado")
    if (
        not isinstance(author, str)
        or not author.strip()
        or len(author) > 160
        or "@" in author
    ):
        return {"error": "Nome inválido"}, 400

    doc = {
        "author": author.strip(),
        "message": message.strip(),
        "createdAt": datetime.now(UTC),
    }
    result = db.sugestoes.insert_one(doc)
    response = {"id": str(result.inserted_id)}
    admin = os.getenv("CONTACT_EMAIL", "").strip()
    if admin:
        try:
            from tasks.tasks import enviar_email_sugestao

            enviar_email_sugestao.apply_async(args=[doc["message"], admin], retry=False)
            return response, 202
        except Exception:
            logging.getLogger(__name__).exception(
                "Sugestão salva, mas o aviso por e-mail falhou."
            )
    return response, 201


def listar_sugestoes(db):
    registros = db.sugestoes.find().sort([("createdAt", -1), ("_id", -1)])
    return [
        {
            "id": str(doc["_id"]),
            "message": doc["message"],
            "author": doc["author"],
            "createdAt": doc["createdAt"].replace(tzinfo=UTC).isoformat(),
        }
        for doc in registros
    ]

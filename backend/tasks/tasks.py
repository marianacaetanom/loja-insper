import os
from datetime import UTC, datetime, timedelta

from flask import render_template
from flask_mailman import EmailMessage, Mail
from pymongo import MongoClient

from banco import nome_banco
from celery_app import celery

mail = Mail()


def get_app():
    from servidor import criar_app

    app = criar_app()
    mail.init_app(app)
    return app


def enviar_mensagem(assunto, destinatarios, texto=None, template=None, **contexto):
    with get_app().app_context():
        corpo = render_template(template, **contexto) if template else texto
        mensagem = EmailMessage(subject=assunto, body=corpo, to=destinatarios)
        if template:
            mensagem.content_subtype = "html"
        mensagem.send()


@celery.task
def enviar_email(to_email, codigo):
    enviar_mensagem(
        "Bem-vindo!", [to_email], template="email/verificacao.html", codigo=codigo
    )


@celery.task
def alterar_senha(email):
    enviar_mensagem("Troca de senha", [email], template="email/alterar_senha.html")


@celery.task
def enviar_lembrete(email, produto):
    enviar_mensagem(
        "Retirada amanhã",
        [email],
        texto=f"Lembrete de retirada amanhã na Loja Insper: {produto}.",
    )


@celery.task
def enviar_email_sugestao(message, destinatarios):
    if isinstance(destinatarios, str):
        destinatarios = [
            email.strip() for email in destinatarios.split(",") if email.strip()
        ]
    enviar_mensagem(
        "Sugestão Loja Insper", destinatarios, texto=f"Nova sugestão:\n\n{message}"
    )


@celery.task
def verificar_reservas():

    mongo_uri = os.getenv("MONGO_URI")

    with MongoClient(mongo_uri) as client:
        db = client[nome_banco()]

        agora = datetime.now(UTC).replace(tzinfo=None)
        inicio = agora.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(
            days=1
        )
        fim = inicio + timedelta(days=1)

        reservas = db.reservas.find(
            {
                "data_retirada": {"$gte": inicio, "$lt": fim},
                "status": "ativa",
                "notificado": False,
            }
        )

        for r in reservas:
            user = db.users.find_one({"_id": r.get("usuario_id", r.get("user_id"))})
            produto = db.produtos.find_one({"_id": r["produto_id"]})

            if not user or not produto:
                continue

            enviar_lembrete.delay(user["email"], produto["nome"])

            db.reservas.update_one({"_id": r["_id"]}, {"$set": {"notificado": True}})

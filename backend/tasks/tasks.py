from flask import render_template
from flask_mailman import EmailMessage, Mail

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
def enviar_email_sugestao(message, destinatarios):
    if isinstance(destinatarios, str):
        destinatarios = [
            email.strip() for email in destinatarios.split(",") if email.strip()
        ]
    enviar_mensagem(
        "Sugestão Loja Insper", destinatarios, texto=f"Nova sugestão:\n\n{message}"
    )

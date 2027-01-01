import logging
import secrets
from datetime import UTC, datetime, timedelta

from email_validator import EmailNotValidError, validate_email
from werkzeug.security import check_password_hash, generate_password_hash


def valida_informacoes(db, nome, email, pwd):
    try:
        v = validate_email(email)
        email = v.normalized
    except EmailNotValidError:
        return None, "Email inválido"

    dominios_validos = ["al.insper.edu.br", "insper.edu.br"]
    dominio = email.split("@")[-1]
    if dominio not in dominios_validos:
        return None, "Use um email institucional da faculdade."

    if len(pwd) < 8:
        return None, "Senha muito curta. Use pelo menos 8 caracteres."

    row = db.users.find_one({"email": email})

    if row:
        return None, "Usuário já cadastrado."

    pwd_hash = generate_password_hash(pwd)
    codigo = secrets.token_hex(3)
    expira = (datetime.now(UTC).replace(tzinfo=None) + timedelta(minutes=25)).strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    user_doc = {
        "nome": nome,
        "email": email,
        "senha_hash": pwd_hash,
        "email_codigo": codigo,
        "codigo_expira": expira,
    }

    try:
        result = db.users.insert_one(user_doc)
    except Exception:
        logging.getLogger(__name__).exception("Falha em services/services_auth")
        return None, "Erro ao salvar usuário"

    try:
        from tasks.tasks import enviar_email

        enviar_email.delay(email, codigo)
    except Exception:
        logging.getLogger(__name__).exception(
            "Falha ao agendar enviar_email; verifique worker. Continuando..."
        )

    return result, None


def alterar_senha(db, email):
    row = db.users.find_one({"email": email})
    if not row:
        return None, "Este email não está cadastrado."
    else:
        try:
            from tasks.tasks import alterar_senha as task_alterar_senha

            task_alterar_senha.delay(email)
        except Exception:
            logging.getLogger(__name__).exception(
                "Falha ao agendar alterar_senha task; verifique worker."
            )

        return row, None


def autenticar_usuario(db, email, pwd):
    try:
        email = validate_email(email).normalized
    except EmailNotValidError:
        return None, "Email inválido."

    user = db.users.find_one({"email": email})
    if not user or not check_password_hash(user["senha_hash"], pwd):
        return None, "Email ou senha inválidos."

    return user, None

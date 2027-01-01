import logging

from email_validator import EmailNotValidError, validate_email
from pymongo.errors import DuplicateKeyError
from werkzeug.security import check_password_hash, generate_password_hash

ADMIN_EMAIL = "joao.silva@insper.edu.br"


def valida_informacoes(db, nome, email, pwd, *, first_name=None, last_name=None):
    try:
        v = validate_email(email, check_deliverability=False)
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

    if row or email == ADMIN_EMAIL:
        return None, "Usuário já cadastrado."

    user_doc = {"nome": nome, "email": email, "senha_hash": generate_password_hash(pwd)}
    if first_name and last_name:
        user_doc.update(firstName=first_name, lastName=last_name)
    db.users.create_index("email", unique=True, sparse=True)
    try:
        return db.users.insert_one(user_doc), None
    except DuplicateKeyError:
        return None, "Usuário já cadastrado."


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
        email = validate_email(email, check_deliverability=False).normalized
    except EmailNotValidError:
        return None, "Email inválido."

    user = db.users.find_one({"email": email})
    if (
        email == ADMIN_EMAIL
        or not user
        or not user.get("senha_hash")
        or not check_password_hash(user["senha_hash"], pwd)
    ):
        return None, "Email ou senha inválidos."

    return user, None

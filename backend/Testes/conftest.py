from functools import partial

import mongomock
import pytest
from email_validator import validate_email


@pytest.fixture(autouse=True)
def infraestrutura_local(monkeypatch):
    """Evita conexões externas durante os testes de unidade e de rotas."""
    monkeypatch.setattr("banco.MongoClient", mongomock.MongoClient)
    monkeypatch.setattr("tasks.tasks.enviar_email.delay", lambda *args: None)
    monkeypatch.setattr("tasks.tasks.alterar_senha.delay", lambda *args: None)
    monkeypatch.setattr(
        "services.services_auth.validate_email",
        partial(validate_email, check_deliverability=False),
    )


@pytest.fixture
def client():
    from servidor import criar_app

    app = criar_app({"TESTING": True, "SECRET_KEY": "test_secret_key"})
    with app.test_client() as client:
        yield client

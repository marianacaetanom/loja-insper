from unittest.mock import patch

import pytest

from tasks.tasks import enviar_email_sugestao


@patch("tasks.tasks.enviar_email_sugestao")
def test_sugestao_email_sucesso(mock_task, client, monkeypatch):
    monkeypatch.setenv("CONTACT_EMAIL", "admin@teste.com")

    response = client.post("/api/sugestoes", json={"message": "Sugestão válida"})

    mock_task.apply_async.assert_called_once_with(
        args=["Sugestão válida", "admin@teste.com"], retry=False
    )
    assert response.status_code == 202


@patch("tasks.tasks.EmailMessage")
@patch("tasks.tasks.get_app")
def test_sugestao_email_falha(mock_get_app, mock_email):
    mock_app = mock_get_app.return_value
    mock_app.app_context.return_value.__enter__.return_value = mock_app

    mock_email.return_value.send.side_effect = Exception("Erro SMTP")

    with pytest.raises(Exception, match="Erro SMTP"):
        enviar_email_sugestao("Mensagem de teste", "admin@teste.com")


@pytest.fixture
def caixa(monkeypatch):
    import mongomock

    db = mongomock.MongoClient().loja
    monkeypatch.setattr("rotas.sugestoes.get_db", lambda: db)
    monkeypatch.delenv("CONTACT_EMAIL", raising=False)
    return db


def test_caixa_compartilhada_e_acesso_restrito(client, caixa):
    app = client.application
    senha = "exemplo-de-teste"
    result = app.test_cli_runner().invoke(
        args=["configurar-admin"], input=f"{senha}\n{senha}\n"
    )
    assert result.exit_code == 0
    url = "/api/sugestoes"
    admin = app.test_client()
    login = {"email": "joao.silva@insper.edu.br", "password": senha}
    assert client.get(url).status_code == 401
    assert (
        admin.post(url + "/sessao", json={**login, "password": "incorreta"}).status_code
        == 401
    )
    assert admin.get(url).status_code == 401
    assert admin.post(url + "/sessao", json=login).status_code == 204
    assert admin.get(url).json == []
    for message in ["Primeira", "  Segunda "]:
        response = client.post(
            url,
            json={
                "author": "Ana Silva",
                "message": message,
                "email": "privado",
                "isAdmin": True,
            },
        )
        assert response.status_code == 201
    assert client.get(url).status_code == 401
    items = admin.get(url).json
    assert [item["message"] for item in items] == ["Segunda", "Primeira"]
    assert items[0]["id"] == response.json["id"]
    assert items[0]["author"] == "Ana Silva"
    assert set(items[0]) == {"id", "author", "message", "createdAt"}
    assert admin.delete(url + "/sessao").status_code == 204
    assert admin.get(url).status_code == 401


@pytest.mark.parametrize(
    "dados",
    [
        {},
        {"message": "  "},
        {"message": "a" * 1001},
        {"message": "Oi", "author": {}},
        ["Oi"],
    ],
)
def test_sugestao_invalida(client, caixa, dados):
    assert client.post("/api/sugestoes", json=dados).status_code == 400
    assert caixa.sugestoes.count_documents({}) == 0


@patch("tasks.tasks.enviar_email_sugestao.apply_async", side_effect=ConnectionError)
def test_falha_email_preserva_sugestao(_task, client, caixa, monkeypatch):
    monkeypatch.setenv("CONTACT_EMAIL", "loja@example.org")
    response = client.post("/api/sugestoes", json={"message": "Sugestão"})
    assert response.status_code == 201
    assert caixa.sugestoes.count_documents({}) == 1


def test_banco_indisponivel(client, monkeypatch):
    monkeypatch.setattr("rotas.sugestoes.get_db", lambda: None)
    assert (
        client.post("/api/sugestoes", json={"message": "Sugestão"}).status_code == 503
    )

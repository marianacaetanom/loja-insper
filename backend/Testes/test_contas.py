import mongomock
import pytest

DADOS = {
    "email": " Ana@al.insper.edu.br ",
    "password": "senha-teste",
    "firstName": "Ana",
    "lastName": "Silva",
}
API = "/api/contas"
LOGIN = API + "/sessao"


@pytest.fixture
def db(monkeypatch):
    banco = mongomock.MongoClient().loja
    monkeypatch.setattr("rotas.contas.get_db", lambda: banco)
    return banco


def test_contas(client, db):
    assert client.post(API, json=DADOS).status_code == 201
    assert db.users.find_one()["senha_hash"] != DADOS["password"]
    assert client.post(API, json=DADOS).status_code == 409
    assert client.get(LOGIN).status_code == 401
    assert client.post(LOGIN, json=DADOS | {"password": "errada"}).status_code == 401
    assert client.post(LOGIN, json=DADOS).status_code == 200
    assert "senha_hash" not in client.get(LOGIN).json
    outro = client.application.test_client()
    assert outro.post(LOGIN, json=DADOS).status_code == 200
    assert client.patch(API, json=DADOS | {"lastName": "Souza"}).status_code == 200
    assert outro.get(LOGIN).json["nome"] == "Ana Souza"
    senha = {"currentPassword": "errada", "password": "senha-nova"}
    assert client.post(API + "/senha", json=senha).status_code == 403
    senha["currentPassword"] = DADOS["password"]
    assert client.post(API + "/senha", json=senha).status_code == 204
    assert outro.get(LOGIN).status_code == 401
    assert client.delete("/api/sugestoes/sessao").status_code == 204
    assert client.get(LOGIN).status_code == 401
    assert outro.post(LOGIN, json=DADOS).status_code == 401
    assert outro.post(LOGIN, json=DADOS | senha).status_code == 200


def test_cadastro_invalido(client, db):
    for campos in (
        {"email": "joao.silva@insper.edu.br"},
        {"lastName": " "},
        {"email": "ana@example.com"},
        {"password": "curta"},
    ):
        assert client.post(API, json=DADOS | campos).status_code in (400, 409)
    assert db.users.count_documents({}) == 0

from io import BytesIO
from unittest.mock import patch

import mongomock
import pytest
from bson import ObjectId

from tasks.tasks import alterar_senha, enviar_email, enviar_lembrete


@pytest.fixture
def banco(monkeypatch):
    db = mongomock.MongoClient().loja
    for modulo in ("rotas.adm", "rotas.user", "services.services_adm"):
        monkeypatch.setattr(f"{modulo}.get_db", lambda: db)
    return db


def test_reserva_do_perfil_ao_cancelamento(client, banco):
    usuario = banco.users.insert_one(
        {"nome": "Ana Silva", "email": "ana@example.org"}
    ).inserted_id
    produto = banco.produtos.insert_one({"nome": "Livro", "quantidade": 1}).inserted_id
    dados = {
        "usuario_id": str(usuario),
        "produto_id": str(produto),
        "data_retirada": "2027-05-01",
    }
    with client.session_transaction() as sessao:
        sessao["user_id"] = str(usuario)
    assert client.post("/reservas", json=dados).status_code == 200
    assert client.post("/reservas", json=dados).json["erro"] == "Produto esgotado"
    reserva = client.get("/reservas?status=ativa").json[0]
    assert reserva["usuario"]["nome"] == "Ana Silva"
    assert "email" not in reserva["usuario"]
    assert reserva["produto"]["titulo"] == "Livro"
    assert client.get("/user/perfil").json["pendentes"][0]["id"] == reserva["_id"]
    assert client.post(f"/user/reserva/{reserva['_id']}/cancelar").status_code == 200
    assert client.get("/user/perfil").json["historico"][0]["status"] == "cancelada"


@patch("rotas.adm.cloudinary.uploader.upload", return_value={"secure_url": "imagem"})
def test_produto_com_imagem_e_edicao_sem_reenvio(upload, client, banco):
    dados = {
        "titulo": "Livro",
        "descricao": "Teste",
        "cor": "azul",
        "tamanho": "M",
        "valor": "80",
        "quantidade": "3",
        "desconto": "25",
    }
    assert client.post("/produto", data=dados).status_code == 400
    resposta = client.post(
        "/produto", data={**dados, "image": (BytesIO(b"teste"), "livro.png")}
    )
    produto_id = resposta.json["produto"]["id"]
    dados.update(titulo="Caderno", desconto="50")
    assert client.put(f"/produto/{produto_id}", data=dados).status_code == 200
    produto = banco.produtos.find_one({"_id": ObjectId(produto_id)})
    assert produto["nome"] == produto["titulo"] == "Caderno"
    assert produto["valor_final"] == 40
    assert produto["image_url"] == "imagem"
    upload.assert_called_once()
    assert client.get("/admin/dashboard").json["produtos_estoque_baixo"] == 1


@patch("tasks.tasks.EmailMessage")
def test_conteudos_de_email(mensagem):
    enviar_email("teste@example.org", "abc123")
    assert "abc123" in mensagem.call_args.kwargs["body"]
    alterar_senha("teste@example.org")
    assert "senha" in mensagem.call_args.kwargs["body"]
    enviar_lembrete("teste@example.org", "Livro")
    assert "Livro" in mensagem.call_args.kwargs["body"]
    assert mensagem.return_value.send.call_count == 3

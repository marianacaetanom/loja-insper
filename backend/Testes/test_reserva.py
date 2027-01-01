from datetime import datetime

import mongomock
from bson.objectid import ObjectId

from services.services_user import criar_reserva
from servidor import app


def test_criar_reserva_sucesso():
    client = mongomock.MongoClient()
    db = client["test_db"]

    user_id = ObjectId()
    produto_id = ObjectId()

    db.produtos.insert_one({"_id": produto_id, "quantidade": 2})

    resultado = criar_reserva(
        db=db, user_id=str(user_id), produto_id=str(produto_id), data_str="2026-05-10"
    )

    assert resultado == {"sucesso": "Reserva criada com sucesso"}
    assert db.reservas.count_documents({}) == 1


def test_criar_reserva_produto_esgotado():
    client = mongomock.MongoClient()
    db = client["test_db"]

    produto_id = ObjectId()
    user_id = ObjectId()

    db.produtos.insert_one({"_id": produto_id, "estoque": 0})

    resultado = criar_reserva(db, str(user_id), str(produto_id), "2026-05-10")

    assert resultado["erro"] == "Produto esgotado"


def test_criar_reserva_sucesso_rota(monkeypatch):

    mongo_client = mongomock.MongoClient()
    db = mongo_client["test_db"]

    monkeypatch.setattr("rotas.user.get_db", lambda: db)

    user_id = ObjectId()
    produto_id = ObjectId()

    db.produtos.insert_one({"_id": produto_id, "quantidade": 2})

    with app.test_client() as client:
        response = client.post(
            "/reservas",
            json={
                "user_id": str(user_id),
                "produto_id": str(produto_id),
                "data": "2026-05-10",
            },
        )

    assert response.status_code == 200
    assert response.json["sucesso"] == "Reserva criada com sucesso"


def test_obter_reserva_nao_encontrada(monkeypatch):

    mongo_client = mongomock.MongoClient()
    db = mongo_client["test_db"]

    monkeypatch.setattr("rotas.user.get_db", lambda: db)

    reserva_id = ObjectId()

    with app.test_client() as client:
        response = client.get(f"/reservas/{reserva_id}")

    assert response.status_code == 404
    assert response.json["erro"] == "Reserva não encontrada"


def test_obter_reserva_sucesso(monkeypatch):

    mongo_client = mongomock.MongoClient()
    db = mongo_client["test_db"]

    monkeypatch.setattr("rotas.user.get_db", lambda: db)
    reserva_id = ObjectId()

    db.reservas.insert_one(
        {
            "_id": reserva_id,
            "user_id": ObjectId(),
            "produto_id": ObjectId(),
            "data_retirada": datetime(2026, 5, 10),
            "status": "ativa",
        }
    )

    with app.test_client() as client:
        response = client.get(f"/reservas/{reserva_id}")

    assert response.status_code == 200
    assert response.json["_id"] == str(reserva_id)


def test_obter_reserva_id_inexistente(monkeypatch):
    mongo_client = mongomock.MongoClient()
    db = mongo_client["test_db"]

    monkeypatch.setattr("rotas.user.get_db", lambda: db)

    reserva_id = str(-1)

    with app.test_client() as client:
        response = client.get(f"/reservas/{reserva_id}")

    assert response.status_code == 400
    assert response.json["erro"] == "ID inválido"

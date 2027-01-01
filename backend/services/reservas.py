from datetime import datetime

from bson import ObjectId


def serializar_reserva(reserva):
    reserva = reserva.copy()
    reserva["_id"] = str(reserva["_id"])

    for campo in ("usuario_id", "user_id"):
        if isinstance(reserva.get(campo), ObjectId):
            reserva[campo] = str(reserva[campo])

    if "produto_id" in reserva and isinstance(reserva["produto_id"], ObjectId):
        reserva["produto_id"] = str(reserva["produto_id"])

    if "data_reserva" in reserva and isinstance(reserva["data_reserva"], datetime):
        reserva["data_reserva"] = reserva["data_reserva"].isoformat()

    if "data_retirada" in reserva and isinstance(reserva["data_retirada"], datetime):
        reserva["data_retirada"] = reserva["data_retirada"].isoformat()

    return reserva

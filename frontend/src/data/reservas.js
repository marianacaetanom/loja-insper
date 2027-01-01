import { getBackendUserById } from "./user.js";
import { backendReservations } from "./fixtures/reservas.js";
import { getBackendProductById, mapBackendProductToUi } from "./products.js";

const RESERVATIONS_STORAGE_KEY = "insper_reservas";

export { backendReservations };

const cloneReservations = (reservations) =>
  reservations.map((reservation) => ({ ...reservation }));

const getStorage = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  return window.localStorage;
};

const getInitialReservations = () => cloneReservations(backendReservations);

const readReservationsFromStorage = () => {
  const storage = getStorage();

  if (!storage) {
    return getInitialReservations();
  }

  const raw = storage.getItem(RESERVATIONS_STORAGE_KEY);

  if (!raw) {
    const initialReservations = getInitialReservations();
    storage.setItem(
      RESERVATIONS_STORAGE_KEY,
      JSON.stringify(initialReservations),
    );
    return initialReservations;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getInitialReservations();
  } catch {
    const initialReservations = getInitialReservations();
    storage.setItem(
      RESERVATIONS_STORAGE_KEY,
      JSON.stringify(initialReservations),
    );
    return initialReservations;
  }
};

const writeReservationsToStorage = (reservations) => {
  const storage = getStorage();
  if (!storage) return;

  storage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
};

export const getAllReservations = () => readReservationsFromStorage();

export const saveReservation = (reservation) => {
  const currentReservations = readReservationsFromStorage();
  const nextReservations = [...currentReservations, reservation];

  writeReservationsToStorage(nextReservations);
  return reservation;
};

export const cancelReservation = (reservationId) => {
  const currentReservations = readReservationsFromStorage();
  const nextReservations = currentReservations.filter(
    (reservation) => reservation._id !== reservationId,
  );

  writeReservationsToStorage(nextReservations);
  return nextReservations;
};

const formatDateLabel = (value) => {
  if (!value) return "";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("pt-BR");
};

const formatTimeLabel = (value) => {
  if (!value) return "";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });
};

export const getBackendReservationsByUserId = (usuarioId) => {
  return getAllReservations().filter(
    (reservation) => reservation.usuario_id === usuarioId,
  );
};

export const getBackendActiveReservationsByUserId = (usuarioId) => {
  return getBackendReservationsByUserId(usuarioId).filter(
    (reservation) => reservation.status === "ativa",
  );
};

export const mapBackendReservationToUi = (reservation) => {
  const backendProduct = getBackendProductById(reservation.produto_id);
  const uiProduct = backendProduct
    ? mapBackendProductToUi(backendProduct)
    : null;

  return {
    id: reservation._id,
    userId: reservation.usuario_id,
    productId: reservation.produto_id,
    quantity: reservation.quantidade,
    reservationDate: reservation.data_reserva,
    reservationDateLabel: formatDateLabel(reservation.data_reserva),
    reservationTimeLabel: formatTimeLabel(reservation.data_reserva),
    pickupDate: reservation.data_retirada,
    pickupDateLabel: formatDateLabel(reservation.data_retirada),
    pickupTimeLabel: formatTimeLabel(reservation.data_retirada),
    status: reservation.status,
    statusLabel:
      reservation.status === "ativa"
        ? "Agendado"
        : reservation.status === "retirada"
          ? "Retirado"
          : "Cancelado",
    productName: uiProduct?.name ?? "Produto",
    image: uiProduct?.image ?? "/images/product-placeholder.jpg",
  };
};

export const getReservationsForUserUi = (usuarioId) => {
  return getBackendReservationsByUserId(usuarioId).map(
    mapBackendReservationToUi,
  );
};

export const getActiveReservationsForUserUi = (usuarioId) => {
  return getBackendActiveReservationsByUserId(usuarioId).map(
    mapBackendReservationToUi,
  );
};

export const createReservation = ({
  userId,
  productId,
  quantity,
  scheduledAt,
}) => {
  const reservation = {
    _id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    usuario_id: userId,
    nome: getBackendUserById(userId)?.nome,
    produto_id: productId,
    quantidade: quantity,
    data_reserva: scheduledAt,
    data_retirada: scheduledAt,
    status: "ativa",
  };

  saveReservation(reservation);
  return reservation;
};

export function getAdminReservations() {
  return getAllReservations().map((reservation) => {
    const user = getBackendUserById(reservation.usuario_id) ?? {nome: reservation.nome};
    const product = getBackendProductById(reservation.produto_id);
    const name =
      user?.nome &&
      !user.nome.includes("@") &&
      user.nome !== user.email?.split("@")[0]
        ? user.nome
        : "Nome não informado";
    const item = product?.nome ?? "Produto";
    return {
      id: reservation._id,
      userName: name,
      client: name,
      product: item,
      items: [item],
      pickupDate: formatDateLabel(reservation.data_reserva),
      pickupTime: formatTimeLabel(reservation.data_reserva),
    };
  });
}

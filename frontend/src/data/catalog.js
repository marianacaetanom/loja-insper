import { backendProducts } from "./products.js";

const normalize = (name) => name.trim().toLowerCase();

function unitsPickedUp(reservations) {
  const names = new Map(
    backendProducts.map(({ _id, nome }) => [_id, normalize(nome)]),
  );
  const totals = new Map();
  for (const reservation of reservations) {
    if (reservation.status !== "retirada") continue;
    const name = names.get(reservation.produto_id);
    if (!name) continue;
    totals.set(name, (totals.get(name) ?? 0) + Number(reservation.quantidade));
  }
  return (product) => totals.get(normalize(product.name)) ?? 0;
}

export function sortCatalog(products, order, reservations = []) {
  switch (order) {
    case "newest":
      return [...products].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
      );
    case "popular": {
      const units = unitsPickedUp(reservations);
      return [...products].sort((a, b) => units(b) - units(a));
    }
    default:
      return products;
  }
}

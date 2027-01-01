import test from "node:test";
import assert from "node:assert/strict";
import { sortCatalog } from "../src/data/catalog.js";
import {
  getUniqueProductsUi,
  getBackendProductsByName,
} from "../src/data/products.js";

test("novidades e retorno à relevância preservam o catálogo", () => {
  const products = getUniqueProductsUi();
  const original = [...products];
  assert.equal(sortCatalog(products, "newest")[0].name, "Garrafa Térmica");
  assert.deepEqual(sortCatalog(products, "relevance"), original);
});

test("mais vendidos soma variantes retiradas e ignora reservas em aberto ou canceladas", () => {
  const products = getUniqueProductsUi();
  const [first, second] = getBackendProductsByName("Moletom");
  const reservations = [
    { produto_id: products[0].id, quantidade: 4, status: "retirada" },
    { produto_id: first._id, quantidade: 3, status: "retirada" },
    { produto_id: second._id, quantidade: 2, status: "retirada" },
    { produto_id: products[2].id, quantidade: 20, status: "ativa" },
    { produto_id: products[3].id, quantidade: 20, status: "cancelada" },
  ];
  assert.deepEqual(
    sortCatalog(products, "popular", reservations).map((p) => p.name),
    ["Moletom", "Camiseta", "Boné", "Mochila", "Caneca", "Garrafa Térmica"],
  );
});

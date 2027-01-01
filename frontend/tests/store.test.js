import test from "node:test";
import assert from "node:assert/strict";
import { initialProductForm, productPayload } from "../src/app/pages/admin/productForm.js";
import { getClosestVariant, getFeaturedBackendProducts } from "../src/data/products.js";
import { getAllReservations, cancelReservation, createReservation, getAdminReservations } from "../src/data/reservas.js";

test("cadastro e edição convertem preço, desconto e estoque", () => {
  const form = initialProductForm({ valor: 80, desconto: 25, quantidade: 0 });
  assert.equal(form.quantidade, "0");
  assert.equal(productPayload(form, "abc").valor_final, 60);
  assert.equal(productPayload(form, "abc")._id, "abc");
  assert.equal("_id" in productPayload(initialProductForm()), false);
});

test("variantes priorizam a combinação exata e depois o tamanho", () => {
  const variants = [{ tamanho: "P", cor: "azul" }, { tamanho: "M", cor: "preto" }];
  assert.equal(getClosestVariant(variants, "M", "preto"), variants[1]);
  assert.equal(getClosestVariant(variants, "P", "preto"), variants[0]);
  assert.equal(getClosestVariant([], "M", "azul"), null);
});

test("destaques incluem uma variante em promoção por nome", () => {
  const products = getFeaturedBackendProducts();
  assert.ok(products.length > 0);
  assert.ok(products.every((p) => p.desconto > 0));
  assert.equal(new Set(products.map((p) => p.nome.trim().toLowerCase())).size, products.length);
});

test("reserva local aparece no painel e pode ser cancelada", (t) => {
  const storage = new Map();
  globalThis.window = { localStorage: {
    getItem: (key) => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  }};
  t.after(() => { delete globalThis.window; });
  const before = getAllReservations();
  const item = createReservation({
    userId: before[0].usuario_id, productId: before[0].produto_id,
    quantity: 2, scheduledAt: "2027-01-12T14:00:00Z",
  });
  assert.ok(getAdminReservations().some((r) => r.id === item._id));
  cancelReservation(item._id);
  assert.deepEqual(getAllReservations(), before);
});

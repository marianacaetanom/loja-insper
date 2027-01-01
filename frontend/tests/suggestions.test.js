import test from "node:test";
import assert from "node:assert/strict";
import {
  getAdminSuggestions,
  submitSuggestion,
} from "../src/data/suggestions.js";
import {
  backendUsers,
  setCurrentUserId,
  clearCurrentUserId,
} from "../src/data/user.js";

test("sugestões persistem após sair e aparecem em ordem de envio inversa para o admin", (t) => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key),
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  const customer = backendUsers.find((user) => !user.isAdmin);
  const admin = backendUsers.find((user) => user.isAdmin);
  assert.throws(() => submitSuggestion("Sem login"));
  setCurrentUserId(customer._id);
  assert.throws(() => submitSuggestion("  "));
  assert.throws(() => submitSuggestion("x".repeat(1001)));
  submitSuggestion(" Canecas ");
  submitSuggestion("Mais cores");
  assert.throws(getAdminSuggestions);
  clearCurrentUserId();
  assert.throws(getAdminSuggestions);
  setCurrentUserId(admin._id);
  const items = getAdminSuggestions();
  assert.deepEqual(
    items.map((item) => item.message),
    ["Mais cores", "Canecas"],
  );
  assert.equal(items[0].author, customer.nome);
  assert.ok(!JSON.stringify(items).includes(customer.email));
});

import { backendUsers } from "../src/data/fixtures/user.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  getAdminSuggestions,
  submitSuggestion,
} from "../src/data/suggestions.js";
import {
  setCurrentUserId,
  clearCurrentUserId,
  authenticateUser,
} from "../src/data/user.js";

test("envio usa a API e a consulta exige acesso administrativo", async (t) => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key),
    setItem: (k, v) => data.set(k, v),
    removeItem: (key) => data.delete(key),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  const customer = backendUsers.find((u) => !u.isAdmin);
  const admin = backendUsers.find((u) => u.isAdmin);
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "1" }, { status: 201 }),
  );
  await assert.rejects(submitSuggestion("Sem login"));
  request.mock.mockImplementationOnce(async () => Response.json(customer));
  await authenticateUser(customer.email, "teste");
  request.mock.resetCalls();
  setCurrentUserId(customer._id);
  await assert.rejects(submitSuggestion("  "));
  await assert.rejects(submitSuggestion("x".repeat(1001)));
  await submitSuggestion(" Canecas ");
  assert.equal(request.mock.callCount(), 1);
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "/api/sugestoes");
  assert.deepEqual(JSON.parse(options.body), {
    author: customer.nome,
    message: "Canecas",
  });
  await assert.rejects(getAdminSuggestions());
  request.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(submitSuggestion("Mochilas"));
  clearCurrentUserId();
  request.mock.mockImplementation(
    async () => new Response(null, { status: 401 }),
  );
  assert.equal(await authenticateUser(admin.email, "errada"), null);
  request.mock.mockImplementationOnce(
    async () => new Response(null, { status: 204 }),
  );
  await authenticateUser(admin.email, "teste");
  setCurrentUserId(admin._id);
  await assert.rejects(getAdminSuggestions(), /Sessão expirada/);
  const items = [{ id: "1", author: customer.nome, message: "Canecas" }];
  request.mock.mockImplementation(async () => Response.json(items));
  assert.deepEqual(await getAdminSuggestions(), items);
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  registerUser,
  authenticateUser,
  restoreSession,
  getCurrentUser,
  clearCurrentUserId,
  setCurrentUserId,
} from "../src/data/user.js";
import {
  createReservation,
  getAdminReservations,
} from "../src/data/reservas.js";

test("cadastro e sessão dependem da API, sem gravar senha no navegador", async (t) => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
  globalThis.window = { localStorage };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.localStorage;
  });
  const name = { firstName: "Ana", lastName: "Silva" };
  const email = "ana@insper.edu.br";
  const user = {
    ...name,
    email,
    nome: "Ana Silva",
    _id: "cliente",
    isAdmin: false,
  };
  const request = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 201 }),
  );
  assert.equal(await registerUser(email, "senha-teste", name), true);
  assert.equal(request.mock.calls[0].arguments[0], "/api/contas");
  request.mock.mockImplementation(
    async () => new Response(null, { status: 409 }),
  );
  assert.equal(await registerUser(email, "senha-teste", name), false);
  request.mock.mockImplementation(
    async () => new Response(null, { status: 401 }),
  );
  assert.equal(await authenticateUser("ana@email.com", "errada"), null);
  localStorage.setItem("insper_user_logged_id", "000000000000000000000002");
  await restoreSession();
  assert.equal(getCurrentUser(), null);
  request.mock.mockImplementation(async () => Response.json(user));
  const login = await authenticateUser(email, "senha-teste");
  setCurrentUserId(login._id);
  assert.deepEqual([...data.values()], ["cliente"]);
  const reservation = createReservation({
    userId: login._id,
    productId: "000000000000000000000001",
    quantity: 1,
    scheduledAt: "2027-02-01T12:00:00Z",
  });
  clearCurrentUserId();
  const item = getAdminReservations().find((r) => r.id === reservation._id);
  assert.equal(item.client, "Ana Silva");
  assert.ok(!("email" in item));
  request.mock.mockImplementation(async () => {
    throw new Error("offline");
  });
  await assert.rejects(registerUser(email, "senha-teste", name));
});

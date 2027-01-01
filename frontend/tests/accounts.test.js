import {
  createReservation,
  getAdminReservations,
} from "../src/data/reservas.js";
import { updateLocalName } from "../src/data/localAccounts.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  registerUser,
  authenticateUser,
  getBackendUserById,
  getBackendUserByEmail,
} from "../src/data/user.js";

test("conta local persiste, valida a senha e não sobrescreve usuários", async (t) => {
  const data = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => data.get(key),
      setItem: (key, value) => data.set(key, value),
    },
  };
  t.after(() => {
    delete globalThis.window;
  });
  const name = { firstName: " Ana  Maria ", lastName: " de Souza " };
  const email = "teste@example.org";
  assert.equal(
    await registerUser(" TESTE@example.org ", "senha-de-teste", name),
    true,
  );
  assert.ok(!JSON.stringify([...data.values()]).includes("senha-de-teste"));
  assert.equal(await registerUser(email, "outra", name), false);
  assert.equal(await registerUser("ana@email.com", "outra", name), false);
  assert.equal(await authenticateUser(email, "incorreta"), null);
  const user = await authenticateUser(email, "senha-de-teste");
  assert.equal(user.isAdmin, false);
  assert.ok(!("promocoes_email" in user || "notificacoes_push" in user));
  assert.deepEqual(getBackendUserById(user._id), getBackendUserByEmail(email));
  const reservation = createReservation({
    userId: user._id,
    productId: "000000000000000000000001",
    quantity: 1,
    scheduledAt: "2027-02-01T12:00:00Z",
  });
  const adminView = () =>
    getAdminReservations().find((item) => item.id === reservation._id);
  assert.equal(adminView().client, "Ana Maria de Souza");
  assert.equal(adminView().userName, "Ana Maria de Souza");
  assert.ok(!("email" in adminView()) && !("phone" in adminView()));
  updateLocalName(user._id, { firstName: "Ana", lastName: "Silva" });
  assert.equal(adminView().client, "Ana Silva");
  window.localStorage.setItem = () => {
    throw new Error("sem espaço");
  };
  await assert.rejects(
    registerUser("novo@example.org", "senha", name),
    /sem espaço/,
  );
  assert.equal(getBackendUserByEmail("novo@example.org"), null);
});

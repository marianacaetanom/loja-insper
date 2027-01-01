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
  const email = "teste@example.org";
  assert.equal(
    await registerUser(" TESTE@example.org ", "senha-de-teste", true),
    true,
  );
  assert.ok(!JSON.stringify([...data.values()]).includes("senha-de-teste"));
  assert.equal(await registerUser(email, "outra", false), false);
  assert.equal(await registerUser("ana@email.com", "outra", false), false);
  assert.equal(await authenticateUser(email, "incorreta"), null);
  const user = await authenticateUser(email, "senha-de-teste");
  assert.equal(user.isAdmin, false);
  assert.equal(user.promocoes_email, true);
  assert.deepEqual(getBackendUserById(user._id), getBackendUserByEmail(email));
  window.localStorage.setItem = () => {
    throw new Error("sem espaço");
  };
  await assert.rejects(
    registerUser("novo@example.org", "senha", false),
    /sem espaço/,
  );
  assert.equal(getBackendUserByEmail("novo@example.org"), null);
});

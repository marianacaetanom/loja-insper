import test from "node:test";
import assert from "node:assert/strict";
import {
  logoutAdmin,
  retryAdminLogout,
  loginAdmin,
} from "../src/data/adminSession.js";

test("saída da administração repete falhas e para após confirmação", async (t) => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key),
    setItem: (k, v) => data.set(k, v),
    removeItem: (key) => data.delete(key),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  const request = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  assert.equal(await logoutAdmin(), false);
  request.mock.mockImplementation(
    async () => new Response(null, { status: 503 }),
  );
  assert.equal(await retryAdminLogout(), false);
  request.mock.mockImplementation(
    async () => new Response(null, { status: 204 }),
  );
  assert.equal(await retryAdminLogout(), true);
  await retryAdminLogout();
  assert.deepEqual(
    request.mock.calls.map((c) => c.arguments[1].method),
    ["DELETE", "DELETE", "DELETE"],
  );
  const pending = logoutAdmin();
  const login = loginAdmin("admin@example.org", "exemplo");
  await pending;
  assert.equal(await login, true);
  assert.equal(request.mock.calls.at(-1).arguments[1].method, "POST");
});

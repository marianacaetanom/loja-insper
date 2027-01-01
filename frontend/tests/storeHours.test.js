import test from "node:test";
import assert from "node:assert/strict";
import {
  readHours,
  saveHours,
  formatHours,
  validDay,
} from "../src/data/storeHours.js";

test("horários salvos reaparecem na consulta e dias fechados ocultam os períodos", (t) => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (key) => data.get(key),
    setItem: (key, value) => data.set(key, value),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  const hours = readHours();
  assert.equal(hours.length, 7);
  assert.equal(formatHours(hours[0]), "Fechado");
  hours[1].open = "08:30";
  hours[2].isOpen = false;
  saveHours(hours);
  assert.equal(formatHours(readHours()[1]), "08:30 – 14:00  /  15:00 – 20:00");
  assert.equal(formatHours(readHours()[2]), "Fechado");
});

test("horários permitem período único e rejeitam intervalos incompletos ou sobrepostos", () => {
  const day = { isOpen: true, open: "09:00", close: "12:00" };
  assert.ok(validDay(day));
  assert.equal(formatHours(day), "09:00 – 12:00");
  assert.ok(!validDay({ ...day, open: "13:00" }));
  assert.ok(!validDay({ ...day, breakEnd: "14:00" }));
  assert.ok(!validDay({ ...day, breakEnd: "11:00", reopenClose: "18:00" }));
});

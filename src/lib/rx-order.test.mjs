//JJQR - AI (2026-11-29) - why: owner: "the printing on prescriptions should follow what I put first... they get shuffled". Medicines entered Z, A, M must print Z, A, M (fake patient and drugs only).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inEnteredOrder } from "./rx-order.ts";
import { buildPrescriptionHtml } from "./print-forms-html.ts";

const doctor = { full_name: "Test Doctor, MD", license_number: "0000000", ptr_number: "0000000", s2_number: null };
const patient = { full_name: "Test Patient One", sex: "Female", address: "123 Sample St." };
const T0 = Date.parse("2026-11-29T01:00:00.000Z");
const iso = (ms) => new Date(T0 + ms).toISOString();
const row = (name, ms) => ({ id: `id-${name}`, generic_name: name, dosage: "500MG", quantity: "10", instruction: "1 TAB", created_at: iso(ms) });

const printedOrder = (items) => {
  const html = buildPrescriptionHtml({ origin: "http://forms.test", pageSize: "148mm 210mm", doctor, patient, age: "34", date: "November 29, 2026", items });
  const names = ["ZINC TESTMED", "AMOXICILLIN TESTMED", "METFORMIN TESTMED"];
  return names.map((n) => ({ n, at: html.indexOf(n) })).sort((a, b) => a.at - b.at).map((x) => x.n);
};

test("entered Z, A, M comes back from the server in any row order and prints Z, A, M", () => {
  const entered = ["ZINC TESTMED", "AMOXICILLIN TESTMED", "METFORMIN TESTMED"];
  // the server stamps each line one ms after the one before; the database hands them back in a shuffled order
  const shuffled = [row("AMOXICILLIN TESTMED", 1), row("METFORMIN TESTMED", 2), row("ZINC TESTMED", 0)];
  const back = inEnteredOrder(shuffled);
  assert.deepEqual(back.map((i) => i.generic_name), entered);
  assert.deepEqual(printedOrder(back), entered);
  // and the shuffled list on its own prints shuffled (this is what used to reach the paper)
  assert.notDeepEqual(printedOrder(shuffled), entered);
});

test("inEnteredOrder: stable for equal times (old rows), untouched when a time is missing, never mutates", () => {
  const same = [row("B", 0), row("A", 0), row("C", 0)];
  assert.deepEqual(inEnteredOrder(same).map((i) => i.generic_name), ["B", "A", "C"]);
  const partly = [row("B", 5), { id: "x", generic_name: "A" }, row("C", 1)];
  assert.deepEqual(inEnteredOrder(partly).map((i) => i.generic_name), ["B", "A", "C"]);
  const input = [row("B", 2), row("A", 1)];
  inEnteredOrder(input);
  assert.deepEqual(input.map((i) => i.generic_name), ["B", "A"]);
  assert.deepEqual(inEnteredOrder(undefined), []);
  assert.deepEqual(inEnteredOrder(null), []);
});

test("the entry list shows the medicines in the order entered and every server read goes through inEnteredOrder", () => {
  const form = readFileSync(new URL("../components/doctor/PrescriptionForm.tsx", import.meta.url), "utf8");
  const lineList = form.slice(form.indexOf("function LineItemList("), form.indexOf("function LineItemList(") + 400);
  assert.ok(!/localeCompare|\.sort\(/.test(lineList), "LineItemList must not sort the medicines A-Z");
  const clinical = readFileSync(new URL("./data/clinical.ts", import.meta.url), "utf8");
  assert.match(clinical, /prescription_line_items: inEnteredOrder\(/);
  assert.match(clinical, /prescription_template_items: inEnteredOrder\(/);
});
//JJQR - END

import test from "node:test";
import assert from "node:assert/strict";
import { defaults } from "../src/lib/editorial";
import { editorialSchema, photoPath } from "../src/lib/editorial-server";

test("os dados iniciais podem ser publicados sem perder campos", () => {
  assert.deepEqual(editorialSchema.parse(defaults), defaults);
});

test("galeria aceita somente imagens locais ou enviadas pelo painel", () => {
  assert.equal(photoPath.safeParse("/api/uploads/123-abc.webp").success, true);
  for (const value of ["https://example.org/x.jpg", "/images/../x.jpg", "/images/x.svg", ""]) {
    assert.equal(photoPath.safeParse(value).success, false);
  }
});

test("a página mantém ao menos uma pergunta e um tratamento com destino válido", () => {
  assert.equal(editorialSchema.safeParse({ ...defaults, faq: [] }).success, false);
  assert.equal(editorialSchema.safeParse({ ...defaults, treatments: [] }).success, false);
  const treatments = [{ ...defaults.treatments[0], href: "#inexistente" }];
  assert.equal(editorialSchema.safeParse({ ...defaults, treatments }).success, false);
});

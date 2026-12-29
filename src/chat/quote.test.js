import test from "node:test";
import assert from "node:assert/strict";
import { extractModelReply } from "./modelResponse.js";
import {
  extractKnownQuoteDetails,
  normalizeQuoteDraft,
  validateQuote,
  validateQuoteField,
} from "./quote.js";

test("validates mobile numbers, dimensions with units, and material choices", () => {
  assert.equal(validateQuoteField("mobile", "9876543210"), true);
  assert.equal(validateQuoteField("mobile", "987654321"), false);
  assert.equal(validateQuoteField("dimensions", "8 ft x 6 ft"), true);
  assert.equal(validateQuoteField("dimensions", "8 x 6"), false);
  assert.equal(validateQuoteField("material", "Not sure"), true);
  assert.equal(validateQuoteField("material", "Aluminium"), false);
});

test("extracts supplied quote details so the chat does not ask for them again", () => {
  const quote = extractKnownQuoteDetails([
    { role: "user", content: "My name is Irfan, need a gate in Hassan, 8 ft x 6 ft, MS. Call 9876543210 next week." },
  ]);

  assert.equal(quote.name, "Irfan");
  assert.equal(quote.mobile, "9876543210");
  assert.equal(quote.area, "Hassan");
  assert.equal(quote.workType, "Gate");
  assert.equal(quote.dimensions, "8 ft x 6 ft");
  assert.equal(quote.material, "MS");
  assert.equal(quote.neededWhen, "next week");
});

test("does not mistake the shop contact numbers for the customer's mobile", () => {
  const quote = extractKnownQuoteDetails([
    { role: "user", content: "My gate is in hassan. Call 9972587697 or WhatsApp 9148229764." },
  ]);
  assert.equal(quote.area, "hassan");
  assert.equal(quote.mobile, "");
});

test("extracts common Romanized Kannada and Kannada-script quote details", () => {
  const roman = extractKnownQuoteDetails([
    { role: "user", content: "Nanage quote beku. Nanna hesaru Irfan, gate 8 ft x 6 ft, Hassan, MS." },
  ]);
  assert.equal(roman.name, "Irfan");
  assert.equal(roman.area, "Hassan");
  assert.equal(roman.workType, "Gate");
  assert.equal(roman.dimensions, "8 ft x 6 ft");
  assert.equal(roman.material, "MS");

  const kannada = extractKnownQuoteDetails([
    { role: "user", content: "ನನ್ನ ಹೆಸರು ಇರ್ಫಾನ್, ಹಾಸನ, ಗೇಟ್ 8 ಅಡಿ x 6 ಅಡಿ, ಎಂಎಸ್, ಮುಂದಿನ ವಾರ" },
  ]);
  assert.equal(kannada.name, "ಇರ್ಫಾನ್");
  assert.equal(kannada.area, "ಹಾಸನ");
  assert.equal(kannada.workType, "Gate");
  assert.equal(kannada.dimensions, "8 ಅಡಿ x 6 ಅಡಿ");
  assert.equal(kannada.material, "MS");
  assert.equal(kannada.neededWhen, "ಮುಂದಿನ ವಾರ");
});

test("quote validation requires every field and normalizes untrusted input", () => {
  const { quote, invalidField } = validateQuote({ name: "  ", mobile: "x" });
  assert.equal(quote.name, "");
  assert.equal(invalidField, "name");
  assert.deepEqual(normalizeQuoteDraft({ unknown: "ignored", area: " Hassan " }).area, "Hassan");
});

test("extracts model replies from Workers AI response formats", () => {
  assert.equal(extractModelReply({ response: " Hello " }), "Hello");
  assert.equal(extractModelReply({ choices: [{ message: { content: " Kannada reply " } }] }), "Kannada reply");
  assert.equal(extractModelReply({ choices: [{ message: { content: null } }] }), "");
});

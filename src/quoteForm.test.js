import test from "node:test";
import assert from "node:assert/strict";
import { quoteWorkTypes, validateQuoteForm } from "./quoteForm.js";

const validSubmission = {
  name: "  Anu Rao  ",
  mobile: "9876543210",
  place: "  Hassan  ",
  work: "Gate",
  details: "  Main entrance gate  ",
  contactConsent: true,
  website: "",
};

test("validates and normalizes a quote request", () => {
  assert.deepEqual(quoteWorkTypes, [
    "Gate",
    "Window grill",
    "Railing",
    "Rolling shutter",
    "Roofing shed",
    "Fabrication",
    "Repair",
  ]);
  assert.deepEqual(validateQuoteForm(validSubmission), {
    data: {
      name: "Anu Rao",
      mobile: "9876543210",
      place: "Hassan",
      work: "Gate",
      details: "Main entrance gate",
      contactConsent: true,
    },
  });
});

test("rejects invalid Indian numbers, work types, and missing consent", () => {
  assert.match(validateQuoteForm({ ...validSubmission, mobile: "1234567890" }).error, /10-digit Indian/);
  assert.match(validateQuoteForm({ ...validSubmission, work: "Painting" }).error, /type of work/);
  assert.match(validateQuoteForm({ ...validSubmission, contactConsent: false }).error, /allow us to contact/);
});

test("rejects honeypot submissions and oversized details", () => {
  assert.match(validateQuoteForm({ ...validSubmission, website: "spam" }).error, /Invalid form submission/);
  assert.match(validateQuoteForm({ ...validSubmission, details: "x".repeat(2001) }).error, /2000 characters/);
});

test("rejects overlong names and places without truncating them", () => {
  assert.match(validateQuoteForm({ ...validSubmission, name: "x".repeat(81) }).error, /80 characters/);
  assert.match(validateQuoteForm({ ...validSubmission, place: "x".repeat(121) }).error, /120 characters/);
});

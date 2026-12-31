import test from "node:test";
import assert from "node:assert/strict";
import {
  isEmailDeliveryConfigured,
  sendEmailThroughWeb3Forms,
  sendEnquiryEmail,
} from "./emailDelivery.js";

test("sends an enquiry through the same-origin Worker endpoint", async () => {
  const calls = [];
  const result = await sendEnquiryEmail(
    { subject: "New quote", message: "Name: Test customer" },
    async (url, options) => {
      calls.push({ url, options });
      return Response.json({ sent: true });
    },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/email-send");
  assert.equal(calls[0].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    subject: "New quote",
    message: "Name: Test customer",
  });
  assert.deepEqual(result, { sent: true });
});

test("sends to Web3Forms from the Worker using its configured key", async () => {
  const calls = [];
  const result = await sendEmailThroughWeb3Forms(
    { WEB3FORMS_ACCESS_KEY: " server-only-test-key " },
    { subject: "New quote", message: "Name: Test customer" },
    "https://example.test",
    async (url, options) => {
      calls.push({ url, options });
      return Response.json({ success: true }, { status: 201 });
    },
  );

  assert.equal(isEmailDeliveryConfigured({ WEB3FORMS_ACCESS_KEY: " server-only-test-key " }), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.web3forms.com/submit");
  assert.equal(calls[0].options.headers.origin, "https://example.test");
  assert.equal(calls[0].options.headers.referer, "https://example.test/");
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    access_key: "server-only-test-key",
    from_name: "Hassan Engineering Works website",
    name: "Website enquiry",
    subject: "New quote",
    message: "Name: Test customer",
  });
  assert.deepEqual(result, { sent: true });
});

test("does not send if the Worker has no email key", async () => {
  let called = false;
  const result = await sendEmailThroughWeb3Forms(
    { WEB3FORMS_ACCESS_KEY: " " },
    { subject: "New quote", message: "Test" },
    "https://example.test",
    async () => {
      called = true;
      return Response.json({ success: true });
    },
  );

  assert.equal(isEmailDeliveryConfigured({}), false);
  assert.equal(called, false);
  assert.equal(result.sent, false);
});

test("rejects unsuccessful or malformed Web3Forms responses", async () => {
  const sendWithResponse = async (providerResponse) => sendEmailThroughWeb3Forms(
    { WEB3FORMS_ACCESS_KEY: "server-only-test-key" },
    { subject: "New quote", message: "Test" },
    "https://example.test",
    async () => providerResponse,
  );

  const rejected = await sendWithResponse(Response.json({ success: false }, { status: 422 }));
  const malformedSuccess = await sendWithResponse(Response.json({ message: "Accepted" }, { status: 200 }));

  assert.equal(rejected.sent, false);
  assert.equal(malformedSuccess.sent, false);
});

test("passes server delivery errors back to the form", async () => {
  const result = await sendEnquiryEmail(
    { subject: "New quote", message: "Test" },
    async () => Response.json(
      { error: "Please wait a moment before submitting another enquiry." },
      { status: 429 },
    ),
  );

  assert.deepEqual(result, {
    sent: false,
    error: "Please wait a moment before submitting another enquiry.",
  });
});

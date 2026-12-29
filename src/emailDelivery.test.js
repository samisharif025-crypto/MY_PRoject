import test from "node:test";
import assert from "node:assert/strict";
import { isEmailDeliveryConfigured, sendEnquiryEmail } from "./emailDelivery.js";

const config = {
  EMAILJS_SERVICE_ID: "service-test",
  EMAILJS_TEMPLATE_ID: "template-test",
  EMAILJS_PUBLIC_KEY: "public-test",
  EMAILJS_PRIVATE_KEY: "private-test",
};

test("requires every EmailJS setting before attempting delivery", async () => {
  let fetchCalled = false;
  const result = await sendEnquiryEmail(
    { ...config, EMAILJS_PRIVATE_KEY: "" },
    { subject: "Test", message: "Test" },
    async () => {
      fetchCalled = true;
      return new Response("OK");
    },
  );

  assert.equal(isEmailDeliveryConfigured({ ...config, EMAILJS_PRIVATE_KEY: "" }), false);
  assert.equal(fetchCalled, false);
  assert.deepEqual(result, {
    sent: false,
    error: "Email delivery is not configured on this Worker.",
  });
});

test("only treats EmailJS HTTP 200 with an OK body as accepted", async () => {
  let request;
  const result = await sendEnquiryEmail(
    config,
    { subject: "New quote", message: "Name: Test customer" },
    async (url, options) => {
      request = { url, options, body: JSON.parse(options.body) };
      return new Response("OK", { status: 200 });
    },
  );

  assert.equal(result.sent, true);
  assert.equal(request.url, "https://api.emailjs.com/api/v1.0/email/send");
  assert.equal(request.body.accessToken, config.EMAILJS_PRIVATE_KEY);
  assert.equal(request.body.template_params.to_email, "samisharif025@gmail.com");
  assert.equal(request.body.template_params.message, "Name: Test customer");
});

test("rejects provider errors and non-OK success bodies", async () => {
  const rejected = await sendEnquiryEmail(
    config,
    { subject: "New quote", message: "Name: Test customer" },
    async () => new Response("The recipients address is corrupted", { status: 422 }),
  );
  const malformedSuccess = await sendEnquiryEmail(
    config,
    { subject: "New quote", message: "Name: Test customer" },
    async () => new Response("accepted", { status: 200 }),
  );

  assert.equal(rejected.sent, false);
  assert.equal(malformedSuccess.sent, false);
});

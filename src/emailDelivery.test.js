import test from "node:test";
import assert from "node:assert/strict";
import { isEmailDeliveryConfigured, sendEnquiryEmail } from "./emailDelivery.js";

test("uses the Web3Forms access key configured on the Worker", async () => {
  const calls = [];
  const result = await sendEnquiryEmail(
    { subject: "New quote", message: "Name: Test customer" },
    async (url, options) => {
      calls.push({ url, options });
      if (url === "/api/email-config") {
        return Response.json({ accessKey: "public-test-key" });
      }
      return Response.json({ success: true }, { status: 200 });
    },
  );

  assert.equal(isEmailDeliveryConfigured({ WEB3FORMS_ACCESS_KEY: " public-test-key " }), true);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "/api/email-config");
  assert.equal(calls[1].url, "https://api.web3forms.com/submit");
  assert.deepEqual(JSON.parse(calls[1].options.body), {
    access_key: "public-test-key",
    from_name: "Hassan Engineering Works website",
    name: "Website enquiry",
    subject: "New quote",
    message: "Name: Test customer",
  });
  assert.deepEqual(result, { sent: true });
});

test("does not submit when the public access key is unavailable", async () => {
  const urls = [];
  const result = await sendEnquiryEmail(
    { subject: "New quote", message: "Test" },
    async (url) => {
      urls.push(url);
      return Response.json({ error: "Email delivery is not configured." }, { status: 503 });
    },
  );

  assert.equal(isEmailDeliveryConfigured({ WEB3FORMS_ACCESS_KEY: " " }), false);
  assert.deepEqual(urls, ["/api/email-config"]);
  assert.equal(result.sent, false);
});

test("rejects provider errors and success-shaped responses without success true", async () => {
  const sendWithResponse = async (providerResponse) => sendEnquiryEmail(
    { subject: "New quote", message: "Test" },
    async (url) => (url === "/api/email-config"
      ? Response.json({ accessKey: "public-test-key" })
      : providerResponse),
  );

  const rejected = await sendWithResponse(Response.json({ success: false }, { status: 422 }));
  const malformedSuccess = await sendWithResponse(Response.json({ message: "Accepted" }, { status: 200 }));

  assert.equal(rejected.sent, false);
  assert.equal(malformedSuccess.sent, false);
});

const emailJsEndpoint = "https://api.emailjs.com/api/v1.0/email/send";
const enquiryRecipient = "samisharif025@gmail.com";
const emailJsSettings = [
  "EMAILJS_SERVICE_ID",
  "EMAILJS_TEMPLATE_ID",
  "EMAILJS_PUBLIC_KEY",
  "EMAILJS_PRIVATE_KEY",
];

export function isEmailDeliveryConfigured(env) {
  return emailJsSettings.every((name) => typeof env[name] === "string" && env[name].trim());
}

export async function sendEnquiryEmail(env, { subject, message }, fetcher = globalThis.fetch) {
  if (!isEmailDeliveryConfigured(env)) {
    return { sent: false, error: "Email delivery is not configured on this Worker." };
  }

  try {
    const response = await fetcher(emailJsEndpoint, {
      method: "POST",
      headers: {
        accept: "text/plain",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        service_id: env.EMAILJS_SERVICE_ID,
        template_id: env.EMAILJS_TEMPLATE_ID,
        user_id: env.EMAILJS_PUBLIC_KEY,
        accessToken: env.EMAILJS_PRIVATE_KEY,
        template_params: {
          to_email: enquiryRecipient,
          subject,
          message,
        },
      }),
    });
    const responseBody = await response.text();
    if (response.status === 200 && responseBody.trim() === "OK") return { sent: true };

    console.error("EmailJS did not accept an enquiry.", { status: response.status });
    return { sent: false, error: "The email service did not accept this enquiry." };
  } catch (error) {
    console.error(
      "EmailJS delivery request failed:",
      error instanceof Error ? error.name : "Unknown email delivery error",
    );
    return { sent: false, error: "The email service could not be reached." };
  }
}

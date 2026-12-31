const web3FormsEndpoint = "https://api.web3forms.com/submit";
const sendEndpoint = "/api/email-send";
const deliveryError = "Your enquiry could not be sent. Please try again or call 9972587697.";

export function isEmailDeliveryConfigured(env) {
  return typeof env.WEB3FORMS_ACCESS_KEY === "string" && env.WEB3FORMS_ACCESS_KEY.trim().length > 0;
}

export async function sendEmailThroughWeb3Forms(env, { subject, message }, origin, fetcher = globalThis.fetch) {
  if (!isEmailDeliveryConfigured(env)) {
    return { sent: false, error: "Email delivery is not configured yet. Please call 9972587697." };
  }

  try {
    const response = await fetcher(web3FormsEndpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        origin,
        referer: `${origin}/`,
      },
      body: JSON.stringify({
        access_key: env.WEB3FORMS_ACCESS_KEY.trim(),
        from_name: "Hassan Engineering Works website",
        name: "Website enquiry",
        subject,
        message,
      }),
    });
    const responseBody = await response.json();
    if (response.ok && responseBody.success === true) return { sent: true };

    console.error("Web3Forms did not accept an enquiry.", { status: response.status });
    return { sent: false, error: deliveryError };
  } catch (error) {
    console.error(
      "Web3Forms delivery request failed:",
      error instanceof Error ? error.name : "Unknown email delivery error",
    );
    return { sent: false, error: deliveryError };
  }
}

export async function sendEnquiryEmail({ subject, message }, fetcher = globalThis.fetch) {
  try {
    const response = await fetcher(sendEndpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subject, message }),
    });
    const result = await response.json();
    if (response.ok && result.sent === true) return { sent: true };
    return {
      sent: false,
      error: typeof result.error === "string" ? result.error : deliveryError,
    };
  } catch (error) {
    console.error(
      "Enquiry delivery request failed:",
      error instanceof Error ? error.name : "Unknown email delivery error",
    );
    return { sent: false, error: deliveryError };
  }
}

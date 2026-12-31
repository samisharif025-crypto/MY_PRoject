const web3FormsEndpoint = "https://api.web3forms.com/submit";
const configEndpoint = "/api/email-config";

export function isEmailDeliveryConfigured(env) {
  return typeof env.WEB3FORMS_ACCESS_KEY === "string" && env.WEB3FORMS_ACCESS_KEY.trim().length > 0;
}

export async function sendEnquiryEmail({ subject, message }, fetcher = globalThis.fetch) {
  try {
    const configResponse = await fetcher(configEndpoint, {
      headers: { accept: "application/json" },
    });
    const config = await configResponse.json();
    if (!configResponse.ok || typeof config.accessKey !== "string" || !config.accessKey.trim()) {
      return { sent: false, error: "Email delivery is not configured yet. Please call 9972587697." };
    }

    const response = await fetcher(web3FormsEndpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        access_key: config.accessKey,
        from_name: "Hassan Engineering Works website",
        name: "Website enquiry",
        subject,
        message,
      }),
    });
    const responseBody = await response.json();
    if (response.status === 200 && responseBody.success === true) return { sent: true };

    console.error("Web3Forms did not accept an enquiry.", { status: response.status });
    return { sent: false, error: "Your enquiry could not be sent. Please try again or call 9972587697." };
  } catch (error) {
    console.error(
      "Web3Forms delivery request failed:",
      error instanceof Error ? error.name : "Unknown email delivery error",
    );
    return { sent: false, error: "Your enquiry could not be sent. Please try again or call 9972587697." };
  }
}

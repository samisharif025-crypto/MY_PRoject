import googleVerificationFile from "../public/google430c01e953578366.html";

const verificationPath = "/google430c01e953578366.html";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === verificationPath && (request.method === "GET" || request.method === "HEAD")) {
      return new Response(request.method === "HEAD" ? null : googleVerificationFile, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

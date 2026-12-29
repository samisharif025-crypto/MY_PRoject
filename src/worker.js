import googleVerificationFile from "../public/google430c01e953578366.html";
import { extractModelReply } from "./chat/modelResponse.js";
import { validateQuote } from "./chat/quote.js";

const verificationPath = "/google430c01e953578366.html";
const maxRequestBytes = 12000;
const systemPrompt = `You are the customer assistant for Hassan Engineering Works, a welding and fabrication shop in Hassan, Karnataka.
Only answer questions about the shop and its work. Services include steel gates, window grills, staircase and balcony railings, roofing sheds, and welding repairs.
The business has 22 years of experience. Its address is Besthara Beedi, 2nd Cross, near Vailabi Road, Hassan, Karnataka.
The business works 12 hours a day. If asked for exact opening or closing times, ask the customer to call 9972587697.
Calls: 9972587697. WhatsApp: 9148229764.
Reply briefly, politely, and in the customer's language. Reply in Kannada script when they use Kannada script; use Romanized Kannada when they write Kannada using English letters.
Answer the customer's question first. Do not start collecting quotation details unless they request a quotation; the website will handle that separately.
Never invent prices, delivery dates, or warranties. Say the owner will confirm after measurement.
Never ask for Aadhaar, bank details, OTPs, or passwords. If unsure, give the calling number.
Do not claim that details were saved, sent, or that the owner was notified.`;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}

async function readJson(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxRequestBytes) {
    return { error: jsonResponse({ error: "Request is too large." }, 413) };
  }

  const text = await request.text();
  if (text.length > maxRequestBytes) {
    return { error: jsonResponse({ error: "Request is too large." }, 413) };
  }

  try {
    return { data: JSON.parse(text) };
  } catch {
    return { error: jsonResponse({ error: "Request must contain valid JSON." }, 400) };
  }
}

async function allowRequest(request, env) {
  if (!env.CHAT_RATE_LIMIT || typeof env.CHAT_RATE_LIMIT.limit !== "function") return false;
  const key = request.headers.get("CF-Connecting-IP") || "unknown";
  const result = await env.CHAT_RATE_LIMIT.limit({ key });
  return result.success;
}

async function handleChat(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Use POST for chat requests." }, 405);
  }
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!env.AI || !env.CHAT_RATE_LIMIT) {
    return jsonResponse({ error: "Chat is not configured yet." }, 503);
  }

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const messages = parsed.data?.messages;
  if (
    !Array.isArray(messages) ||
    messages.length < 1 ||
    messages.length > 12 ||
    messages.some(
      (message) =>
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > 1000,
    ) ||
    messages.reduce((length, message) => length + message.content.length, 0) > 6000
  ) {
    return jsonResponse({ error: "Please send a shorter chat message." }, 400);
  }

  if (!(await allowRequest(request, env))) {
    return jsonResponse({ error: "Please wait a moment before sending another message." }, 429);
  }

  const safeMessages = messages.map(({ role, content }) => ({
    role,
    content: content.replace(/(?:\+?91[\s-]?)?[6-9](?:[\s-]?\d){9}\b/g, "[phone number]"),
  }));

  try {
    const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
      messages: [{ role: "system", content: systemPrompt }, ...safeMessages],
      max_completion_tokens: 320,
      chat_template_kwargs: { enable_thinking: false },
      temperature: 0.2,
    });
    const reply = extractModelReply(result);
    if (!reply) {
      const message = result?.choices?.[0]?.message;
      console.error("Workers AI returned no text.", JSON.stringify({
        keys: result && typeof result === "object" ? Object.keys(result) : [],
        responseType: typeof result?.response,
        choiceCount: Array.isArray(result?.choices) ? result.choices.length : 0,
        messageKeys: message && typeof message === "object" ? Object.keys(message) : [],
        contentType: typeof message?.content,
        contentLength: typeof message?.content === "string" ? message.content.length : 0,
        reasoningLength: typeof message?.reasoning_content === "string" ? message.reasoning_content.length : 0,
        finishReason: result?.choices?.[0]?.finish_reason,
      }));
      return jsonResponse({ error: "The assistant returned no reply. Please call 9972587697." }, 502);
    }
    return jsonResponse({ reply: reply.slice(0, 1000) });
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown AI error";
    console.error("Workers AI chat request failed:", errorType);
    return jsonResponse({ error: "Chat is temporarily unavailable. Please call 9972587697." }, 503);
  }
}

async function handleQuote(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Use POST to submit a confirmed quotation." }, 405);
  }
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!env.DB || !env.CHAT_RATE_LIMIT) {
    return jsonResponse({ error: "Quotation storage is not configured yet." }, 503);
  }

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  if (parsed.data?.confirmed !== true) {
    return jsonResponse({ error: "Confirm the quotation details before submitting." }, 400);
  }

  const { quote, invalidField } = validateQuote(parsed.data.quote);
  if (invalidField) {
    return jsonResponse({ error: "Some quotation details are missing or invalid." }, 400);
  }
  if (!(await allowRequest(request, env))) {
    return jsonResponse({ error: "Please wait a moment before submitting again." }, 429);
  }

  try {
    await env.DB.prepare(
      `INSERT INTO quotations
        (id, name, mobile, area, work_type, dimensions, material, needed_when)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        crypto.randomUUID(),
        quote.name,
        quote.mobile,
        quote.area,
        quote.workType,
        quote.dimensions,
        quote.material,
        quote.neededWhen,
      )
      .run();
    return jsonResponse({ ok: true });
  } catch {
    console.error("Confirmed quotation could not be stored in D1.");
    return jsonResponse({ error: "The quotation could not be saved. Please call 9972587697." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === verificationPath && (request.method === "GET" || request.method === "HEAD")) {
      return new Response(request.method === "HEAD" ? null : googleVerificationFile, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/chat") return handleChat(request, env);
    if (url.pathname === "/api/quote") return handleQuote(request, env);

    return env.ASSETS.fetch(request);
  },
};

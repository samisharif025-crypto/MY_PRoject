import googleVerificationFile from "../public/google430c01e953578366.html";
import { extractModelReply } from "./chat/modelResponse.js";
import { validateQuote } from "./chat/quote.js";
import { isEmailDeliveryConfigured, sendEmailThroughWeb3Forms } from "./emailDelivery.js";
import { validateQuoteForm } from "./quoteForm.js";
import { calculateRoofEstimate, normalizeRoofSettings } from "./roofEstimate.js";

const verificationPath = "/google430c01e953578366.html";
const maxRequestBytes = 12000;
const ownerCookieName = "hew_owner_session";
const ownerSessionDurationMs = 8 * 60 * 60 * 1000;
const encoder = new TextEncoder();
const systemPrompt = `You are the customer assistant for Hassan Engineering Works, a mobile welding and fabrication service in Hassan, Karnataka. There is no physical shop; work is done at customer locations.
Answer common questions about roofing sheds, roofs, steel gates, window grills, staircase and balcony railings, and welding repairs, using only the verified business details in this prompt.
The business has 22 years of experience.
The business works 12 hours a day. If asked for exact opening or closing times, ask the customer to call 9972587697.
Calls: 9972587697. WhatsApp: 9148229764.
Reply briefly, politely, and in the customer's language. Reply in Kannada script when they use Kannada script; use Romanized Kannada when they write Kannada using English letters.
Answer the customer's question first. Do not start collecting quotation details unless they request a quotation. A roof estimate has a separate guided flow in the website.
Never calculate estimates, material quantities, pipe spacing, structural design, prices, delivery dates, or warranties in chat. The guided roof flow uses code and owner-configured rules; if settings or rates are missing, say the owner will confirm after a site visit.
Never ask for Aadhaar, bank details, OTPs, or passwords. If unsure, give the calling number.
Do not claim that details were saved, sent, or that the owner was notified.`;

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extraHeaders,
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
  if (!isEmailDeliveryConfigured(env)) {
    return jsonResponse({ error: "Email delivery is not configured yet. Please call 9972587697." }, 503);
  }
  if (!env.CHAT_RATE_LIMIT) return jsonResponse({ error: "Quotation rate limiting is not configured." }, 503);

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

  const submitted = new Date();
  const reference = createQuoteReference();
  const submittedAtLabel = `${formatQuoteTimestamp(submitted)} IST`;
  const subject = `New quote: ${quote.workType} - ${quote.name} - ${quote.area}`;
  const email = {
    subject,
    message: formatQuoteEmail(
      reference,
      submittedAtLabel,
      {
        ...quote,
        place: quote.area,
        work: quote.workType,
      },
    ),
  };

  let stored = false;
  if (env.DB) {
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
      stored = true;
    } catch (error) {
      console.error(
        "Quotation was prepared for email, but its D1 copy could not be stored:",
        error instanceof Error ? error.name : "Unknown storage error",
      );
    }
  }

  return jsonResponse({ ok: true, email, reference, submittedAt: submitted.toISOString(), stored });
}

function formatQuoteTimestamp(date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function createQuoteReference() {
  const randomValue = new Uint32Array(1);
  crypto.getRandomValues(randomValue);
  return `HEW-${1000 + (randomValue[0] % 9000)}`;
}

function formatQuoteEmail(reference, submittedAtLabel, quote, estimate = "Not calculated for this enquiry.") {
  return [
    `Reference: ${reference}`,
    `Date and time: ${submittedAtLabel}`,
    "",
    `Name: ${quote.name}`,
    `Mobile number: ${quote.mobile}`,
    `Village / area: ${quote.place || quote.area || "Not provided"}`,
    `Work type: ${quote.work || quote.workType || "Not provided"}`,
    `Size / measurements: ${quote.dimensions || "Not provided"}`,
    `Material: ${quote.material || "Not provided"}`,
    `Date needed: ${quote.neededWhen || "Not provided"}`,
    `Estimate: ${estimate}`,
    `Details: ${quote.details || "Not provided"}`,
    "Contact permission: Yes",
  ].join("\n");
}

async function handleQuoteForm(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Use POST to submit a quote request." }, 405);
  }
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!isEmailDeliveryConfigured(env)) {
    return jsonResponse({ error: "Email delivery is not configured yet. Please call 9972587697." }, 503);
  }
  if (!env.CHAT_RATE_LIMIT) return jsonResponse({ error: "Quote rate limiting is not configured." }, 503);

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const validation = validateQuoteForm(parsed.data);
  if (validation.error) return jsonResponse({ error: validation.error }, 400);
  if (!(await allowRequest(request, env))) {
    return jsonResponse({ error: "Please wait a moment before submitting another enquiry." }, 429);
  }

  const quote = validation.data;
  const submitted = new Date();
  const reference = createQuoteReference();
  const submittedAt = submitted.toISOString();
  const submittedAtLabel = `${formatQuoteTimestamp(submitted)} IST`;
  const subject = `New quote: ${quote.work} - ${quote.name} - ${quote.place}`;
  const email = {
    subject,
    message: formatQuoteEmail(reference, submittedAtLabel, quote),
  };

  return jsonResponse({ ok: true, email, reference, submittedAt });
}

function strictSameOrigin(request) {
  return request.headers.get("Origin") === new URL(request.url).origin;
}

async function handleEmailSend(request, env) {
  if (request.method !== "POST") return jsonResponse({ error: "Use POST to send an enquiry." }, 405);
  if (!strictSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!isEmailDeliveryConfigured(env)) {
    return jsonResponse({ error: "Email delivery is not configured yet. Please call 9972587697." }, 503);
  }
  if (!env.CHAT_RATE_LIMIT) return jsonResponse({ error: "Enquiry rate limiting is not configured." }, 503);

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const { subject, message } = parsed.data || {};
  if (
    typeof subject !== "string"
    || !subject.trim()
    || subject.length > 200
    || /[\r\n]/.test(subject)
    || typeof message !== "string"
    || !message.trim()
    || message.length > 10000
  ) {
    return jsonResponse({ error: "The enquiry details are invalid." }, 400);
  }
  if (!(await allowRequest(request, env))) {
    return jsonResponse({ error: "Please wait a moment before submitting another enquiry." }, 429);
  }

  const delivery = await sendEmailThroughWeb3Forms(
    env,
    { subject: subject.trim(), message: message.trim() },
    new URL(request.url).origin,
  );
  if (!delivery.sent) return jsonResponse({ error: delivery.error }, 502);
  return jsonResponse({ sent: true });
}

function base64UrlEncode(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function ownerHmacKey(password) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function constantTimeTextEqual(first, second) {
  const [firstHash, secondHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(first)),
    crypto.subtle.digest("SHA-256", encoder.encode(second)),
  ]);
  const a = new Uint8Array(firstHash);
  const b = new Uint8Array(secondHash);
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a[index] ^ b[index];
  return difference === 0;
}

function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : "";
}

async function hasOwnerSession(request, env) {
  const password = env.OWNER_SETTINGS_PASSWORD;
  if (typeof password !== "string" || password.length < 16) return false;
  const token = getCookie(request, ownerCookieName);
  const match = token.match(/^(\d{13})\.([A-Za-z0-9_-]+)$/);
  if (!match) return false;
  const expiresAt = Number(match[1]);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() || expiresAt > Date.now() + ownerSessionDurationMs) {
    return false;
  }

  try {
    const signature = base64UrlDecode(match[2]);
    return await crypto.subtle.verify(
      "HMAC",
      await ownerHmacKey(password),
      signature,
      encoder.encode(match[1]),
    );
  } catch {
    return false;
  }
}

async function handleOwnerLogin(request, env) {
  if (request.method !== "POST") return jsonResponse({ error: "Use POST to sign in." }, 405);
  if (!strictSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (typeof env.OWNER_SETTINGS_PASSWORD !== "string" || env.OWNER_SETTINGS_PASSWORD.length < 16) {
    return jsonResponse({ error: "Owner settings are not configured. Set a password secret first." }, 503);
  }
  if (!(await allowRequest(request, env))) return jsonResponse({ error: "Please wait before trying again." }, 429);

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const password = parsed.data?.password;
  if (typeof password !== "string" || password.length > 256
    || !(await constantTimeTextEqual(password, env.OWNER_SETTINGS_PASSWORD))) {
    return jsonResponse({ error: "Password is incorrect." }, 401);
  }

  const expiresAt = Date.now() + ownerSessionDurationMs;
  const key = await ownerHmacKey(env.OWNER_SETTINGS_PASSWORD);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(String(expiresAt)));
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const response = jsonResponse({ ok: true });
  response.headers.append(
    "set-cookie",
    `${ownerCookieName}=${expiresAt}.${base64UrlEncode(new Uint8Array(signature))}; Path=/api/owner; HttpOnly; SameSite=Strict; Max-Age=${ownerSessionDurationMs / 1000}${secure}`,
  );
  return response;
}

function clearOwnerCookie(request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return jsonResponse(
    { ok: true },
    200,
    { "set-cookie": `${ownerCookieName}=; Path=/api/owner; HttpOnly; SameSite=Strict; Max-Age=0${secure}` },
  );
}

async function getOwnerSettings(env) {
  const row = await env.DB.prepare(
    "SELECT settings_json FROM roof_estimate_settings WHERE id = 1",
  ).first();
  if (!row || typeof row.settings_json !== "string") {
    throw new Error("Roof estimate settings are not initialized.");
  }
  const parsed = normalizeRoofSettings(JSON.parse(row.settings_json));
  if (parsed.error) throw new Error("Stored roof estimate settings are invalid.");
  return parsed.settings;
}

async function handleOwnerSettings(request, env) {
  if (!(await hasOwnerSession(request, env))) {
    return jsonResponse({ error: "Sign in to access owner settings." }, 401);
  }
  if (!env.DB) return jsonResponse({ error: "Settings storage is not configured." }, 503);

  if (request.method === "GET") {
    try {
      return jsonResponse({ settings: await getOwnerSettings(env) });
    } catch (error) {
      console.error("Could not read roof estimate settings:", error instanceof Error ? error.name : "Unknown error");
      return jsonResponse({ error: "Owner settings could not be loaded." }, 500);
    }
  }
  if (request.method !== "PUT") return jsonResponse({ error: "Use GET or PUT for owner settings." }, 405);
  if (!strictSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const normalized = normalizeRoofSettings(parsed.data?.settings);
  if (normalized.error) return jsonResponse({ error: normalized.error }, 400);

  try {
    await env.DB.prepare(
      `INSERT INTO roof_estimate_settings (id, settings_json, updated_at)
       VALUES (1, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(id) DO UPDATE SET
         settings_json = excluded.settings_json,
         updated_at = excluded.updated_at`,
    ).bind(JSON.stringify(normalized.settings)).run();
    return jsonResponse({ ok: true, settings: normalized.settings });
  } catch (error) {
    console.error("Could not save roof estimate settings:", error instanceof Error ? error.name : "Unknown error");
    return jsonResponse({ error: "Owner settings could not be saved." }, 500);
  }
}

async function handleRoofOptions(request, env) {
  if (request.method !== "GET") return jsonResponse({ error: "Use GET to load estimate options." }, 405);
  if (!env.DB) return jsonResponse({ error: "Estimate settings are not available." }, 503);
  try {
    const settings = await getOwnerSettings(env);
    return jsonResponse({
      roofDesign: settings.roofDesign,
      slopeAxis: settings.slopeAxis,
      sheetTypes: settings.sheetOptions.map(({ name }) => name),
      pipeOptions: settings.pipeOptions.map(({ name }) => name),
    });
  } catch (error) {
    console.error("Could not load roof estimate options:", error instanceof Error ? error.name : "Unknown error");
    return jsonResponse({ error: "Estimate options are not available." }, 500);
  }
}

async function handleRoofCalculation(request, env) {
  if (request.method !== "POST") return jsonResponse({ error: "Use POST to calculate a roof estimate." }, 405);
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!env.DB) return jsonResponse({ error: "Estimate settings are not available." }, 503);
  if (!env.CHAT_RATE_LIMIT) return jsonResponse({ error: "Estimate rate limiting is not configured." }, 503);
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  if (!(await allowRequest(request, env))) return jsonResponse({ error: "Please wait before calculating another estimate." }, 429);

  try {
    const result = calculateRoofEstimate(parsed.data, await getOwnerSettings(env));
    if (result.error) return jsonResponse({ error: result.error }, 400);
    return jsonResponse({ estimate: result });
  } catch (error) {
    console.error("Roof estimate calculation failed:", error instanceof Error ? error.name : "Unknown error");
    return jsonResponse({ error: "The roof estimate could not be calculated." }, 500);
  }
}

function formatRoofEstimateEmail(reference, name, mobile, input, estimate, neededWhen) {
  const lines = [
    `Reference: ${reference}`,
    `Date and time: ${formatQuoteTimestamp(new Date())} IST`,
    `Name: ${name}`,
    `Mobile: ${mobile}`,
    "Village / area: " + input.location,
    "Work type: Roofing shed estimate",
    `Size / measurements: ${input.length} x ${input.width} x ${input.height}`,
    `Material: ${input.sheetType}; pipe ${input.pipeOption}`,
    `Date needed: ${neededWhen || "Not provided"}`,
    `Length: ${input.length}`,
    `Width: ${input.width}`,
    `Height: ${input.height}`,
    `Slope: ${input.slope}`,
    `Sheet type: ${input.sheetType}`,
    `Pipe size/thickness: ${input.pipeOption}`,
    `Open sides: ${input.openSides}`,
    `Location: ${input.location}`,
    "Contact permission: Yes",
  ];
  if (estimate.areaSqFt !== undefined) lines.push(`Estimate: Roof area including configured slope and overhang: ${estimate.areaSqFt} sq ft`);
  if (estimate.complete) {
    lines.push(
      `Materials: ${JSON.stringify(estimate.materials)}`,
      `Approximate price range: INR ${estimate.priceRangeInr.low}-${estimate.priceRangeInr.high}`,
    );
  } else {
    lines.push("Estimate: Materials and/or rates are not fully configured; owner confirmation is required.");
  }
  lines.push("Final price and design to be confirmed after a site visit.");
  return lines.join("\n");
}

async function handleRoofSubmission(request, env) {
  if (request.method !== "POST") return jsonResponse({ error: "Use POST to submit a roof enquiry." }, 405);
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!isEmailDeliveryConfigured(env)) {
    return jsonResponse({ error: "Email delivery is not configured yet. Please call 9972587697." }, 503);
  }
  if (!env.DB || !env.CHAT_RATE_LIMIT) return jsonResponse({ error: "Enquiry storage is not configured." }, 503);
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const data = parsed.data;
  const name = typeof data?.name === "string" ? data.name.trim().replace(/\s+/g, " ") : "";
  if (
    !name || name.length > 80
    || typeof data?.mobile !== "string" || !/^[6-9]\d{9}$/.test(data.mobile)
    || typeof data?.neededWhen !== "string" || data.neededWhen.trim().length < 2 || data.neededWhen.trim().length > 100
    || /[\r\n]/.test(data.neededWhen)
    || data?.consent !== true
    || typeof data?.requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.requestId)
    || !data?.roofInput || typeof data.roofInput !== "object" || Array.isArray(data.roofInput)
  ) {
    return jsonResponse({ error: "Check the name, 10-digit mobile number, consent, and roof details." }, 400);
  }
  if (!(await allowRequest(request, env))) return jsonResponse({ error: "Please wait before submitting again." }, 429);

  try {
    const settings = await getOwnerSettings(env);
    const estimate = calculateRoofEstimate(data.roofInput, settings);
    if (estimate.error) return jsonResponse({ error: estimate.error }, 400);
    const existing = await env.DB.prepare(
      "SELECT reference, roof_input_json, estimate_json, name, mobile, notification_status FROM roof_estimate_enquiries WHERE id = ?",
    ).bind(data.requestId).first();
    const neededWhen = data.neededWhen.trim().replace(/\s+/g, " ");
    const inputJson = JSON.stringify({ ...data.roofInput, neededWhen });
    if (existing && (existing.roof_input_json !== inputJson || existing.name !== name || existing.mobile !== data.mobile)) {
      return jsonResponse({ error: "This enquiry reference was already used for different details." }, 409);
    }

    const reference = existing?.reference || createQuoteReference();
    const savedEstimate = existing ? JSON.parse(existing.estimate_json) : estimate;
    if (!existing) {
      await env.DB.prepare(
        `INSERT INTO roof_estimate_enquiries
          (id, reference, name, mobile, consent, roof_input_json, estimate_json)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
      ).bind(
        data.requestId,
        reference,
        name,
        data.mobile,
        inputJson,
        JSON.stringify(estimate),
      ).run();
    }

    if (existing?.notification_status === "sent") {
      return jsonResponse({ ok: true, saved: true, notificationSent: true, reference });
    }
    const email = {
      subject: `Roof estimate enquiry ${reference} - ${name} - ${data.roofInput.location}`,
      message: formatRoofEstimateEmail(
        reference,
        name,
        data.mobile,
        data.roofInput,
        savedEstimate,
        neededWhen,
      ),
    };
    return jsonResponse({ ok: true, saved: true, notificationSent: false, reference, email });
  } catch (error) {
    console.error("Roof enquiry could not be saved:", error instanceof Error ? error.name : "Unknown error");
    return jsonResponse({ error: "Your enquiry could not be confirmed. Please call 9972587697." }, 500);
  }
}

async function handleRoofNotificationStatus(request, env) {
  if (request.method !== "POST") return jsonResponse({ error: "Use POST to update the enquiry notification." }, 405);
  if (!isSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!env.DB) return jsonResponse({ error: "Enquiry storage is not configured." }, 503);

  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const { requestId, sent } = parsed.data || {};
  if (
    typeof requestId !== "string"
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)
    || typeof sent !== "boolean"
  ) {
    return jsonResponse({ error: "The enquiry reference or notification status is invalid." }, 400);
  }

  try {
    const existing = await env.DB.prepare(
      "SELECT id FROM roof_estimate_enquiries WHERE id = ?",
    ).bind(requestId).first();
    if (!existing) return jsonResponse({ error: "The saved enquiry could not be found." }, 404);
    await env.DB.prepare(
      "UPDATE roof_estimate_enquiries SET notification_status = ? WHERE id = ?",
    ).bind(sent ? "sent" : "failed", requestId).run();
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("Roof enquiry notification status could not be stored:", error instanceof Error ? error.name : "Unknown storage error");
    return jsonResponse({ error: "The enquiry notification status could not be saved." }, 500);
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
    if (url.pathname === "/api/email-send") return handleEmailSend(request, env);
    if (url.pathname === "/api/quote") return handleQuote(request, env);
    if (url.pathname === "/api/quote-form") return handleQuoteForm(request, env);
    if (url.pathname === "/api/owner/login") return handleOwnerLogin(request, env);
    if (url.pathname === "/api/owner/logout") {
      if (request.method !== "POST") return jsonResponse({ error: "Use POST to sign out." }, 405);
      if (!strictSameOrigin(request)) return jsonResponse({ error: "Request origin is not allowed." }, 403);
      return clearOwnerCookie(request);
    }
    if (url.pathname === "/api/owner/settings") return handleOwnerSettings(request, env);
    if (url.pathname === "/api/estimate/options") return handleRoofOptions(request, env);
    if (url.pathname === "/api/estimate/calculate") return handleRoofCalculation(request, env);
    if (url.pathname === "/api/estimate/submit") return handleRoofSubmission(request, env);
    if (url.pathname === "/api/estimate/notification") return handleRoofNotificationStatus(request, env);

    return env.ASSETS.fetch(request);
  },
};

export const quoteFieldOrder = [
  "name",
  "mobile",
  "area",
  "workType",
  "dimensions",
  "material",
  "neededWhen",
];

const fieldLimits = {
  name: 80,
  mobile: 10,
  area: 100,
  workType: 120,
  dimensions: 64,
  material: 32,
  neededWhen: 100,
};

const dimensionsPattern =
  /^\s*\d+(?:\.\d+)?\s*(?:ft|feet|foot|m|metre|meter|metres|meters|ಅಡಿ|ಮೀಟರ್|ಮೀಟರು)?\s*(?:x|×|by)\s*\d+(?:\.\d+)?\s*(?:ft|feet|foot|m|metre|meter|metres|meters|ಅಡಿ|ಮೀಟರ್|ಮೀಟರು)\s*$/iu;

export function normalizeQuoteDraft(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  return Object.fromEntries(
    quoteFieldOrder.map((field) => [
      field,
      typeof source[field] === "string" ? source[field].trim() : "",
    ]),
  );
}

export function validateQuoteField(field, value) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!quoteFieldOrder.includes(field)) return false;
  if (!text || text.length > fieldLimits[field]) return false;

  if (field === "mobile") return /^\d{10}$/.test(text);
  if (field === "dimensions") return dimensionsPattern.test(text);
  if (field === "material") {
    return ["MS", "Stainless steel", "Not sure"].includes(text);
  }
  return text.length >= 2 && !/[\r\n]/.test(text);
}

export function validateQuote(input) {
  const quote = normalizeQuoteDraft(input);
  const invalidField = quoteFieldOrder.find(
    (field) => !validateQuoteField(field, quote[field]),
  );
  return { quote, invalidField };
}

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return "";
}

function cleanCapturedValue(value) {
  return value
    .split(/\s+(?:and\s+)?(?:i need|i want|need|want|my number|mobile|phone|in|from|for)\b/i)[0]
    .replace(/[,.!?;:]+$/, "")
    .trim();
}

export function extractKnownQuoteDetails(messages) {
  const text = messages
    .filter((message) => message?.role === "user" && typeof message.content === "string")
    .map((message) => message.content)
    .reverse()
    .join("\n");
  const quote = normalizeQuoteDraft({});

  const mobile = text.match(/(?:\+?91[\s-]?)?([6-9]\d{9})\b/);
  if (mobile && !["9972587697", "9148229864"].includes(mobile[1])) quote.mobile = mobile[1];

  const dimensions = text.match(
    /\d+(?:\.\d+)?\s*(?:ft|feet|foot|m|metre|meter|metres|meters|ಅಡಿ|ಮೀಟರ್|ಮೀಟರು)?\s*(?:x|×|by)\s*\d+(?:\.\d+)?\s*(?:ft|feet|foot|m|metre|meter|metres|meters|ಅಡಿ|ಮೀಟರ್|ಮೀಟರು)(?=\s|$|[,.;!?])/iu,
  );
  if (dimensions && validateQuoteField("dimensions", dimensions[0])) {
    quote.dimensions = dimensions[0].trim();
  }

  const name = firstMatch(text, [
    /(?:my name is|name is|name:)\s*([^,\n.!?;]{2,80})/i,
    /(?:nanna hesaru|hesaru)\s*[:=]?\s*([^,\n.!?;]{2,80})/i,
    /(?:ನನ್ನ ಹೆಸರು|ಹೆಸರು)\s*[:=]?\s*([^,\n.!?;]{2,80})/u,
    /\bi(?:'m| am)\s+([A-Z][A-Za-z'-]{1,40}(?:\s+[A-Z][A-Za-z'-]{1,40})?)(?=\s|[,.;!?]|$)/,
  ]);
  if (name) quote.name = cleanCapturedValue(name);

  const area = firstMatch(text, [
    /(?:village|area|location)\s*(?:is|:)?\s*([^,\n.!?;]{2,100})/i,
    /(?:ooru|grama|pradesha)\s*[:=]?\s*([^,\n.!?;]{2,100})/i,
    /(?:ಊರು|ಗ್ರಾಮ|ಪ್ರದೇಶ)\s*[:=]?\s*([^,\n.!?;]{2,100})/u,
    /(ಹಾಸನ)/u,
    /\b(hassan)\b/i,
    /\b(?:in|from)\s+([A-Z][A-Za-z .'-]{1,60})(?=\s*(?:[,.;!?]|$|\b(?:i need|i want|need|want|for)\b))/i,
  ]);
  if (area) quote.area = cleanCapturedValue(area);

  const services = [
    "steel gate",
    "gate",
    "window grill",
    "grill",
    "staircase railing",
    "balcony railing",
    "railing",
    "roofing shed",
    "shed",
    "welding repair",
    "repair",
    "welding",
    "fabrication",
  ];
  const service = services.find((item) => new RegExp(`\\b${item.replace(" ", "\\s+")}\\b`, "i").test(text));
  if (service) quote.workType = service.replace(/\b\w/g, (letter) => letter.toUpperCase());
  else if (/ಗೇಟ್/u.test(text)) quote.workType = "Gate";
  else if (/ಗ್ರಿಲ್/u.test(text)) quote.workType = "Grill";
  else if (/ರೇಲಿಂಗ್/u.test(text)) quote.workType = "Railing";
  else if (/ಶೆಡ್/u.test(text)) quote.workType = "Shed";
  else if (/ವೆಲ್ಡಿಂಗ್/u.test(text)) quote.workType = "Welding";

  if (/\b(?:stainless steel|ss)\b|ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್/i.test(text)) quote.material = "Stainless steel";
  else if (/\b(?:mild steel|ms)\b|ಎಂಎಸ್/i.test(text)) quote.material = "MS";
  else if (/\bnot sure\b/i.test(text)) quote.material = "Not sure";

  const timing = firstMatch(text, [
    /\b(asap|urgently|today|tomorrow|this week|next week|this month|next month)\b/i,
    /(ಇಂದು|ನಾಳೆ|ಈ ವಾರ|ಮುಂದಿನ ವಾರ|ತುರ್ತಾಗಿ)/u,
    /\b(?:by|before|on)\s+((?:\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)|(?:\d{1,2}\s+[A-Za-z]{3,9}(?:\s+\d{4})?))/i,
  ]);
  if (timing) quote.neededWhen = timing;

  return quote;
}

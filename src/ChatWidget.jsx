import React, { useEffect, useRef, useState } from "react";
import {
  extractKnownQuoteDetails,
  quoteFieldOrder,
  validateQuote,
  validateQuoteField,
} from "./chat/quote.js";
import { siteData } from "./data/siteData.js";
import { sendEnquiryEmail } from "./emailDelivery.js";
import { normalizeDigits, parseLengthInFeet, parseSlopeDegrees } from "./roofEstimate.js";

const initialMessages = [
  {
    role: "assistant",
    content: "Hello! Ask about our welding and fabrication work in English or Kannada. Type “roof estimate” for a guided roof enquiry.",
  },
];

const roofFieldOrder = ["length", "width", "height", "slope", "sheetType", "pipeOption", "openSides", "location"];

const roofNeededWhenPrompts = {
  en: "When do you need the roofing work?",
  kn: "ರೂಫಿಂಗ್ ಕೆಲಸ ಯಾವಾಗ ಬೇಕು?",
  roman: "Roofing kelasa yaavaga beku?",
};

const roofNeededWhenLabels = {
  en: "Date needed",
  kn: "ಬೇಕಾಗುವ ಸಮಯ",
  roman: "Yaavaga beku",
};

const roofFieldPrompts = {
  en: {
    length: "What is the roof length? Include ft or m (for example, 20 ft).",
    width: "What is the roof width? Include ft or m.",
    height: "What is the low-side height? Include ft or m.",
    slope: "What is the roof slope? Enter degrees or percent (for example, 10 degrees or 10%).",
    sheetType: "Which roofing sheet type do you prefer?",
    pipeOption: "Which pipe size and thickness do you prefer?",
    openSides: "How many sides are open? Enter a number from 0 to 4.",
    location: "Which village or area is the roof work in?",
  },
  kn: {
    length: "ಮೇಲ್ಛಾವಣಿಯ ಉದ್ದ ಎಷ್ಟು? ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಸೇರಿಸಿ (ಉದಾಹರಣೆ: 20 ಅಡಿ).",
    width: "ಮೇಲ್ಛಾವಣಿಯ ಅಗಲ ಎಷ್ಟು? ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಸೇರಿಸಿ.",
    height: "ಕೆಳಭಾಗದ ಎತ್ತರ ಎಷ್ಟು? ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಸೇರಿಸಿ.",
    slope: "ಮೇಲ್ಛಾವಣಿಯ ಇಳಿಜಾರು ಎಷ್ಟು? ಡಿಗ್ರಿ ಅಥವಾ ಶೇಕಡಾವಾರು ಬರೆಯಿರಿ (ಉದಾಹರಣೆ: 10 ಡಿಗ್ರಿ ಅಥವಾ 10%).",
    sheetType: "ಯಾವ roofing sheet ಪ್ರಕಾರ ಬೇಕು?",
    pipeOption: "ಯಾವ pipe size ಮತ್ತು thickness ಬೇಕು?",
    openSides: "ಎಷ್ಟು ಬದಿಗಳು ತೆರೆದಿವೆ? 0 ರಿಂದ 4 ರವರೆಗೆ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ.",
    location: "ಮೇಲ್ಛಾವಣಿ ಕೆಲಸ ಯಾವ ಊರು ಅಥವಾ ಪ್ರದೇಶದಲ್ಲಿ ಇದೆ?",
  },
  roman: {
    length: "Roof length eshtu? Ft athava m serisi (udaaharane: 20 ft).",
    width: "Roof width eshtu? Ft athava m serisi.",
    height: "Kela-bhaagada height eshtu? Ft athava m serisi.",
    slope: "Roof slope eshtu? Degrees athava percent bareyiri (udaaharane: 10 degrees athava 10%).",
    sheetType: "Yaava roofing sheet type beku?",
    pipeOption: "Yaava pipe size mattu thickness beku?",
    openSides: "Eshtu sides open ide? 0 inda 4 varege number kodi.",
    location: "Roof kelasa yaava ooru athava area-dalli ide?",
  },
};

const fieldPrompts = {
  en: {
    name: "What name should we use?",
    mobile: "What is your 10-digit mobile number?",
    area: "Which village or area is the work in?",
    workType: "What type of work do you need?",
    dimensions: "What are the approximate length and height? Include feet or metres.",
    material: "Which material do you prefer: MS, stainless steel, or not sure?",
    neededWhen: "When do you need the work?",
  },
  kn: {
    name: "ನಿಮ್ಮ ಹೆಸರು ಏನು?",
    mobile: "ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಏನು?",
    area: "ಕೆಲಸ ಯಾವ ಊರು ಅಥವಾ ಪ್ರದೇಶದಲ್ಲಿ ಇದೆ?",
    workType: "ನಿಮಗೆ ಯಾವ ಕೆಲಸ ಬೇಕು?",
    dimensions: "ಅಂದಾಜು ಉದ್ದ ಮತ್ತು ಎತ್ತರ ಎಷ್ಟು? ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಸೇರಿಸಿ.",
    material: "ಯಾವ ವಸ್ತು ಬೇಕು: MS, ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್, ಅಥವಾ ಖಚಿತವಿಲ್ಲವೇ?",
    neededWhen: "ಕೆಲಸ ಯಾವಾಗ ಬೇಕು?",
  },
  roman: {
    name: "Nimma hesaru enu?",
    mobile: "Nimma 10-digit mobile number enu?",
    area: "Kelasa yaava ooru athava area-dalli ide?",
    workType: "Nimage yaava kelasa beku?",
    dimensions: "Andaju uddha mattu ettara eshtu? Feet athava metres serisi.",
    material: "Yaava material beku: MS, stainless steel, athava gotthilla?",
    neededWhen: "Kelasa yaavaga beku?",
  },
};

function languageFromText(text) {
  if (/[\u0c80-\u0cff]/.test(text)) return "kn";
  if (/\b(nanage|nanna|beku|yenu|enu|yaava|yaavaga|eshtu|ooru|kelasa|maadi|heli|kodi|gotthilla)\b/i.test(text)) {
    return "roman";
  }
  return "en";
}

function messageLanguage(messages) {
  return languageFromText(
    messages.filter((message) => message.role === "user").map((message) => message.content).join(" "),
  );
}

function hasQuoteIntent(text) {
  return /\b(quote|quotation|estimate)\b|ಕೋಟೇಶನ್|ಅಂದಾಜು|\b(?:quote|quotation|estimate)\s+(?:beku|ಬೇಕು)/i.test(text);
}

function hasRoofEstimateIntent(text) {
  const mentionsRoof = /\b(?:roof|roofing|shed|shelter)\b|ಮೇಲ್ಛಾವಣಿ|ಶೆಡ್/i.test(text);
  const mentionsEstimate = /\b(?:estimate|quotation|quote|price|cost|rate|how much|eshtu)\b|ಅಂದಾಜು|ಬೆಲೆ|ಎಷ್ಟು/i.test(text);
  return mentionsRoof && mentionsEstimate;
}

function localRoofPrompt(field, language, options = {}) {
  const prompt = roofFieldPrompts[language][field];
  if (field === "sheetType" && options.sheetTypes?.length) {
    return `${prompt}\nOptions configured by the owner: ${options.sheetTypes.join(", ")}.`;
  }
  if (field === "pipeOption" && options.pipeOptions?.length) {
    return `${prompt}\nOptions configured by the owner: ${options.pipeOptions.join(", ")}.`;
  }
  if (field === "sheetType" || field === "pipeOption") {
    return `${prompt} If you are not sure, say “not sure”; the owner will confirm.`;
  }
  return prompt;
}

function normalizeRoofAnswer(field, answer, unit = "") {
  const text = answer.trim().replace(/\s+/g, " ");
  if (!text || text.length > 120 || /[\r\n]/.test(answer)) return null;
  if (["length", "width", "height"].includes(field)) {
    const feet = parseLengthInFeet(text)
      ?? (/^\d+(?:\.\d+)?$/.test(text) && ["ft", "m"].includes(unit)
        ? parseLengthInFeet(`${text} ${unit}`)
        : null);
    return feet ? `${Number(feet.toFixed(2))} ft` : null;
  }
  if (field === "slope") {
    const degrees = parseSlopeDegrees(text)
      ?? (/^\d+(?:\.\d+)?$/.test(text) && ["degrees", "%"].includes(unit)
        ? parseSlopeDegrees(`${text} ${unit}`)
        : null);
    return degrees ? `${Number(degrees.toFixed(2))} degrees` : null;
  }
  if (field === "openSides") {
    const digits = normalizeDigits(text);
    return /^[0-4]$/.test(digits) ? digits : null;
  }
  return text;
}

function roofFieldError(field, language) {
  if (["length", "width", "height"].includes(field)) {
    if (language === "kn") return "ದಯವಿಟ್ಟು ಅಳತೆಯನ್ನು ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಜೊತೆಗೆ ಬರೆಯಿರಿ.";
    if (language === "roman") return "Dayavittu measurement-na ft athava m jothe bareyiri.";
    return "Please enter a positive measurement with ft or m.";
  }
  if (field === "slope") {
    if (language === "kn") return "ದಯವಿಟ್ಟು ಇಳಿಜಾರನ್ನು ಡಿಗ್ರಿ ಅಥವಾ ಶೇಕಡಾವಾರು ಜೊತೆಗೆ ಬರೆಯಿರಿ.";
    if (language === "roman") return "Dayavittu slope-na degrees athava percent jothe bareyiri.";
    return "Please enter the slope in degrees or percent.";
  }
  if (field === "openSides") {
    if (language === "kn") return "ದಯವಿಟ್ಟು 0 ರಿಂದ 4 ರವರೆಗೆ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ಬರೆಯಿರಿ.";
    if (language === "roman") return "Dayavittu 0 inda 4 varege whole number kodi.";
    return "Enter a whole number from 0 to 4.";
  }
  if (language === "kn") return "ದಯವಿಟ್ಟು ಈ ವಿವರವನ್ನು ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.";
  if (language === "roman") return "Dayavittu ee detail-na matte check maadi.";
  return "Please check that detail and enter it again.";
}

function estimateIntro(estimate, language) {
  if (!estimate?.areaSqFt) {
    if (language === "kn") return "ಅಂದಾಜಿಗೆ ಬೇಕಾದ roof design, ಇಳಿಜಾರು ದಿಕ್ಕು ಅಥವಾ overhang ವಿವರಗಳು ಇಲ್ಲ. ಯಾವುದೇ ಮೌಲ್ಯವನ್ನು ಊಹಿಸಿಲ್ಲ; ಮಾಲೀಕರು ಅವುಗಳನ್ನು ನಮೂದಿಸುವವರೆಗೆ ವಿಸ್ತೀರ್ಣ ಅಥವಾ ಒಟ್ಟು ಲೆಕ್ಕಿಸಲಾಗುವುದಿಲ್ಲ.";
    if (language === "roman") return "Estimate-ge bekaada roof design, slope direction athava overhang details illa. Yaava value-na assume maadilla; owner ivugalanna enter maaduvavarege area athava total calculate aagalla.";
    return "Required roof design, slope direction, or overhang settings are missing. No values were assumed; area and total remain unavailable until the owner enters them.";
  }
  if (!estimate.complete) {
    if (language === "kn") return `ಹೊಂದಿಸಿರುವ ಇಳಿಜಾರು ಮತ್ತು overhang ಆಧಾರದಲ್ಲಿ ವಿಸ್ತೀರ್ಣ: ${estimate.areaSqFt} ಚದರ ಅಡಿ. ಬೇಕಾದ ವಸ್ತು ನಿಯಮಗಳು ಅಥವಾ ದರಗಳು ಇಲ್ಲದ ಕಾರಣ ವಸ್ತು ಪ್ರಮಾಣ ಮತ್ತು ಒಟ್ಟು ತೋರಿಸಲಾಗುವುದಿಲ್ಲ. ಮಾಲೀಕರು ಖಾಲಿ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿದ ನಂತರವೇ ಲೆಕ್ಕಿಸಲಾಗುತ್ತದೆ.`;
    if (language === "roman") return `Configured slope mattu overhang aadhaaradalli area: ${estimate.areaSqFt} sq ft. Bekaada material rules athava rates illa, aaddarinda material quantity mattu total torisalla. Owner missing details enter maadida nantara maatra calculate aaguttade.`;
    return `Roof area using the entered measurements and configured geometry: ${estimate.areaSqFt} sq ft. Required material rules or rates are missing, so no material quantities or total are shown. The owner must enter the missing values before calculation.`;
  }

  const number = new Intl.NumberFormat("en-IN");
  const materials = estimate.materials;
  const price = `₹${number.format(estimate.priceRangeInr.low)}–₹${number.format(estimate.priceRangeInr.high)}`;
  if (language === "kn") {
    return `ಅಂದಾಜು ಮೇಲ್ಛಾವಣಿ ವಿಸ್ತೀರ್ಣ: ${estimate.areaSqFt} ಚದರ ಅಡಿ.\nವಸ್ತುಗಳು: ${materials.sheets} ಶೀಟ್‌ಗಳು (${materials.sheetLengthFt} ಅಡಿ ಕಟ್ ಉದ್ದ), ${materials.rafters} rafters, ${materials.purlinRows} purlin ಸಾಲುಗಳು, ${materials.posts} posts, wastage ಸೇರಿ ${materials.pipesLengthFt} ಅಡಿ pipe, ಮತ್ತು ${materials.screws} screws.\nಅಂದಾಜು ಬೆಲೆ ಶ್ರೇಣಿ: ${price}.\nಅಂತಿಮ ವಿನ್ಯಾಸ ಮತ್ತು ಬೆಲೆ ಸ್ಥಳ ಪರಿಶೀಲನೆಯ ನಂತರ ದೃಢೀಕರಿಸಲಾಗುತ್ತದೆ.`;
  }
  if (language === "roman") {
    return `Andaju roof area: ${estimate.areaSqFt} sq ft.\nMaterials: ${materials.sheets} sheets (${materials.sheetLengthFt} ft cut length), ${materials.rafters} rafters, ${materials.purlinRows} purlin rows, ${materials.posts} posts, wastage serisi ${materials.pipesLengthFt} ft pipe, mattu ${materials.screws} screws.\nAndaju price range: ${price}.\nFinal design mattu price site visit nantara confirm aaguttade.`;
  }
  return `Approximate roof area: ${estimate.areaSqFt} sq ft.\nMaterials: ${materials.sheets} sheets (${materials.sheetLengthFt} ft cut length), ${materials.rafters} rafters, ${materials.purlinRows} purlin rows, ${materials.posts} posts, ${materials.pipesLengthFt} ft pipe including configured wastage, and ${materials.screws} screws.\nApproximate price range: ${price}.\nFinal design and price are confirmed after a site visit.`;
}

function roofContactPrivacy(language) {
  if (language === "kn") return "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಈ ಅಂದಾಜಿನ ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ. ನಿಮ್ಮ ಹೆಸರನ್ನು ಹೇಳಿ.";
  if (language === "roman") return "Nimma details-na ee estimate bagge nimmannu contact maadalu matra use maadutteve. Nimma hesaru heli.";
  return "We will use your details only to contact you about this estimate. What name should we use?";
}

function roofConfirmation(roof) {
  const { input, estimate, language, name, mobile } = roof;
  const labels = language === "kn"
    ? ["ಉದ್ದ", "ಅಗಲ", "ಕೆಳಭಾಗದ ಎತ್ತರ", "ಇಳಿಜಾರು", "ಶೀಟ್", "ಪೈಪ್", "ತೆರೆದ ಬದಿಗಳು", "ಸ್ಥಳ", "ಹೆಸರು", "ಮೊಬೈಲ್"]
    : language === "roman"
      ? ["Length", "Width", "Kela-bhaagada height", "Slope", "Sheet", "Pipe", "Open sides", "Location", "Hesaru", "Mobile"]
      : ["Length", "Width", "Low-side height", "Slope", "Sheet", "Pipe", "Open sides", "Location", "Name", "Mobile"];
  const details = [
    `${labels[0]}: ${input.length}`,
    `${labels[1]}: ${input.width}`,
    `${labels[2]}: ${input.height}`,
    `${labels[3]}: ${input.slope}`,
    `${labels[4]}: ${input.sheetType}`,
    `${labels[5]}: ${input.pipeOption}`,
    `${labels[6]}: ${input.openSides}`,
    `${labels[7]}: ${input.location}`,
    `${labels[8]}: ${name}`,
    `${labels[9]}: ${mobile}`,
    `${roofNeededWhenLabels[language]}: ${roof.neededWhen || "Not provided"}`,
    estimateIntro(estimate, language),
  ].join("\n");
  if (language === "kn") return `ಅಂದಾಜು ವಿನಂತಿಯ ವಿವರಗಳು:\n${details}\n\nಈ ವಿವರಗಳನ್ನು ಮಾಲೀಕರಿಗೆ ಕಳುಹಿಸಬೇಕೇ?`;
  if (language === "roman") return `Estimate request details:\n${details}\n\nEe details owner-ge kalisabahude?`;
  return `Estimate request summary:\n${details}\n\nMay I send these details to the owner?`;
}

function roofSavedMessage(language, reference, notificationSent) {
  if (!notificationSent) {
    if (language === "kn") return `ನಿಮ್ಮ ವಿನಂತಿ ಉಳಿಸಲಾಗಿದೆ, ಆದರೆ ಮಾಲೀಕರಿಗೆ ಇಮೇಲ್ ಹೋಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು 9972587697 ಗೆ ಕರೆ ಮಾಡಿ. ಉಲ್ಲೇಖ: ${reference}.`;
    if (language === "roman") return `Nimma request save aagide, aadare owner-ge email hogalilla. Dayavittu 9972587697-ge call maadi. Reference: ${reference}.`;
    return `Your enquiry was saved, but the owner email notification failed. Please call 9972587697 to make sure it is seen. Reference: ${reference}.`;
  }
  if (language === "kn") return `ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಮಾಲೀಕರಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ಉಲ್ಲೇಖ: ${reference}. ಅಂತಿಮ ಬೆಲೆ ಮತ್ತು ವಿನ್ಯಾಸ ಸ್ಥಳ ಪರಿಶೀಲನೆಯ ನಂತರ ದೃಢೀಕರಿಸಲಾಗುತ್ತದೆ.`;
  if (language === "roman") return `Dhanyavaadagalu. Nimma request owner-ge kaliside. Reference: ${reference}. Final price mattu design site visit nantara confirm aaguttade.`;
  return `Thank you. Your enquiry was saved and sent to the owner. Reference: ${reference}. Final price and design will be confirmed after a site visit.`;
}

function fieldError(field, language) {
  if (language === "kn") {
    if (field === "mobile") return "ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.";
    if (field === "dimensions") return "ದಯವಿಟ್ಟು ಉದ್ದ ಮತ್ತು ಎತ್ತರವನ್ನು ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಜೊತೆಗೆ ನಮೂದಿಸಿ.";
    return "ದಯವಿಟ್ಟು ಈ ವಿವರವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ನಮೂದಿಸಿ.";
  }
  if (language === "roman") {
    if (field === "mobile") return "Dayavittu 10-digit mobile number kodi.";
    if (field === "dimensions") return "Dayavittu uddha mattu ettaravannu feet athava metres jothe kodi.";
    return "Dayavittu ee vivaravannu sariyagi matte kodi.";
  }
  if (field === "mobile") return "Please enter a 10-digit mobile number.";
  if (field === "dimensions") return "Please include both measurements and a unit, such as 8 ft x 6 ft.";
  return "Please check that detail and enter it again.";
}

function quoteSummary(quote, language) {
  const labels = language === "kn"
    ? ["ಹೆಸರು", "ಮೊಬೈಲ್", "ಊರು / ಪ್ರದೇಶ", "ಕೆಲಸ", "ಅಳತೆ", "ವಸ್ತು", "ಬೇಕಾಗುವ ಸಮಯ"]
    : language === "roman"
      ? ["Hesaru", "Mobile", "Ooru / area", "Kelasa", "Alate", "Material", "Yaavaga beku"]
      : ["Name", "Mobile", "Village / area", "Work", "Measurements", "Material", "Needed when"];
  const values = quoteFieldOrder.map((field) => quote[field]);
  return `${labels.map((label, index) => `${label}: ${values[index]}`).join("\n")}\n\n${
    language === "kn"
      ? "ಈ quotation ವಿನಂತಿಯನ್ನು ಸಲ್ಲಿಸಬೇಕೇ?"
      : language === "roman"
        ? "Ee quotation request submit maadabahude?"
        : "Would you like to submit this quotation request?"
  }`;
}

function quoteNotice(language) {
  if (language === "kn") return "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಈ quotation ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.";
  if (language === "roman") return "Nimma vivaragalannu ee quotation bagge nimmannu contact maadalu matra balasalaguttade.";
  return "Your details are used only to contact you about this quotation.";
}

function nextPrompt(quote, language) {
  const { invalidField } = validateQuote(quote);
  return invalidField ? fieldPrompts[language][invalidField] : "";
}

function makeWhatsAppUrl(message = "Hello, I would like to send photos for my quotation.") {
  return `${siteData.whatsappLink}?text=${encodeURIComponent(message)}`;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState(null);
  const [roofEstimate, setRoofEstimate] = useState(null);
  const [measurementUnit, setMeasurementUnit] = useState("");
  const [quoteLanguage, setQuoteLanguage] = useState("en");
  const [quoteSaved, setQuoteSaved] = useState(false);
  const [error, setError] = useState("");
  const messageListRef = useRef(null);
  const inputRef = useRef(null);
  const roofSubmitLock = useRef(false);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, busy]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;

    const root = document.documentElement;
    const updateViewport = () => {
      const keyboardInset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.style.setProperty("--chat-visual-height", `${viewport.height}px`);
      root.style.setProperty("--chat-keyboard-inset", `${keyboardInset}px`);
      root.classList.toggle("chat-keyboard-open", keyboardInset > 120);
    };
    updateViewport();
    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);
    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
      root.style.removeProperty("--chat-visual-height");
      root.style.removeProperty("--chat-keyboard-inset");
      root.classList.remove("chat-keyboard-open");
    };
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current && !window.matchMedia("(max-width: 599px)").matches) {
      inputRef.current.focus();
    }
  }, [isOpen, quote, roofEstimate, quoteSaved]);

  const appendAssistant = (content) => {
    setMessages((current) => [...current, { role: "assistant", content }]);
  };

  const startQuote = (history) => {
    const language = messageLanguage(history);
    const initialQuote = extractKnownQuoteDetails(history);
    setRoofEstimate(null);
    setQuoteLanguage(language);
    setQuote(initialQuote);
    setQuoteSaved(false);
    setError("");

    const prompt = nextPrompt(initialQuote, language);
    const messagesToAdd = [
      { role: "assistant", content: quoteNotice(language) },
      {
        role: "assistant",
        content: prompt || quoteSummary(initialQuote, language),
      },
    ];
    setMessages((current) => [...history, ...messagesToAdd]);
  };

  const sendChatMessage = async (history) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(data.error || "Chat is temporarily unavailable.");
      }
      appendAssistant(data.reply);
    } catch (requestError) {
      setError(requestError.message || "Chat is temporarily unavailable. Please call 9972587697.");
    } finally {
      setBusy(false);
    }
  };

  const sendQuoteMessage = (text, history) => {
    const supplied = extractKnownQuoteDetails(history);
    const updatedQuote = { ...quote, ...Object.fromEntries(
      Object.entries(supplied).filter(([, value]) => value),
    ) };
    const { invalidField: currentField } = validateQuote(updatedQuote);
    const hasOtherKnownDetails = Object.entries(supplied).some(
      ([field, value]) => field !== currentField && value,
    );
    let invalidCurrentAnswer = false;
    if (currentField && !validateQuoteField(currentField, updatedQuote[currentField])) {
      const directValue = currentField === "mobile" ? text.replace(/\D/g, "") : text.trim();
      if (validateQuoteField(currentField, directValue)) updatedQuote[currentField] = directValue;
      else if (!hasOtherKnownDetails) invalidCurrentAnswer = true;
    }

    const validation = validateQuote(updatedQuote);
    const detectedLanguage = languageFromText(text);
    const responseLanguage = detectedLanguage === "en" ? quoteLanguage : detectedLanguage;
    setQuoteLanguage(responseLanguage);
    setQuote(updatedQuote);
    if (validation.invalidField) {
      if (invalidCurrentAnswer) {
        appendAssistant(`${fieldError(currentField, responseLanguage)}\n\n${fieldPrompts[responseLanguage][currentField]}`);
      } else {
        appendAssistant(fieldPrompts[responseLanguage][validation.invalidField]);
      }
      return;
    }
    const prompt = nextPrompt(updatedQuote, responseLanguage);
    appendAssistant(prompt || quoteSummary(updatedQuote, responseLanguage));
  };

  const startRoofEstimate = async (history) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/estimate/options");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Roof estimate is not available right now.");
      const language = messageLanguage(history);
      const nextRoof = {
        stage: "details",
        step: 0,
        input: {},
        options: data,
        language,
        name: "",
        mobile: "",
        neededWhen: "",
        estimate: null,
        requestId: crypto.randomUUID(),
      };
      setQuote(null);
      setQuoteSaved(false);
      setMeasurementUnit("");
      setRoofEstimate(nextRoof);
      setMessages([
        ...history,
        { role: "assistant", content: localRoofPrompt(roofFieldOrder[0], language, data) },
      ]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Roof estimate is not available right now.");
      appendAssistant("I could not start the roof estimate. Please try later or call 9972587697.");
    } finally {
      setBusy(false);
    }
  };

  const calculateRoof = async (roof, roofInput) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/estimate/calculate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(roofInput),
      });
      const data = await response.json();
      if (!response.ok || !data.estimate) throw new Error(data.error || "The roof estimate could not be calculated.");
      const nextRoof = { ...roof, input: roofInput, estimate: data.estimate, stage: "name" };
      setRoofEstimate(nextRoof);
      appendAssistant(`${estimateIntro(data.estimate, roof.language)}\n\n${roofContactPrivacy(roof.language)}`);
    } catch (requestError) {
      setRoofEstimate({ ...roof, input: roofInput, stage: "estimate-failed" });
      setError(requestError instanceof Error ? requestError.message : "The roof estimate could not be calculated.");
      appendAssistant(
        roof.language === "kn"
          ? "ಅಂದಾಜನ್ನು ಲೆಕ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ 9972587697 ಗೆ ಕರೆ ಮಾಡಿ."
          : roof.language === "roman"
            ? "Estimate calculate maadalu agalilla. Matte try maadi athava 9972587697-ge call maadi."
            : "I could not calculate this estimate. You can try again or call 9972587697.",
      );
    } finally {
      setBusy(false);
    }
  };

  const answerRoofEstimate = async (text, unit) => {
    if (!roofEstimate || busy) return;
    if (roofEstimate.stage === "details") {
      const field = roofFieldOrder[roofEstimate.step];
      const value = normalizeRoofAnswer(field, text, unit);
      if (!value) {
        appendAssistant(`${roofFieldError(field, roofEstimate.language)}\n\n${localRoofPrompt(field, roofEstimate.language, roofEstimate.options)}`);
        return;
      }

      setMeasurementUnit("");
      const roofInput = { ...roofEstimate.input, [field]: value };
      const nextStep = roofEstimate.step + 1;
      if (nextStep < roofFieldOrder.length) {
        setRoofEstimate({ ...roofEstimate, input: roofInput, step: nextStep });
        appendAssistant(localRoofPrompt(roofFieldOrder[nextStep], roofEstimate.language, roofEstimate.options));
        return;
      }
      setRoofEstimate({ ...roofEstimate, input: roofInput, stage: "neededWhen" });
      appendAssistant(roofNeededWhenPrompts[roofEstimate.language]);
      return;
    }

    if (roofEstimate.stage === "neededWhen") {
      const neededWhen = text.trim().replace(/\s+/g, " ");
      if (neededWhen.length < 2 || neededWhen.length > 100 || /[\r\n]/.test(text)) {
        appendAssistant(roofNeededWhenPrompts[roofEstimate.language]);
        return;
      }
      await calculateRoof({ ...roofEstimate, neededWhen }, roofEstimate.input);
      return;
    }

    if (roofEstimate.stage === "name") {
      const name = text.trim().replace(/\s+/g, " ");
      if (name.length < 2 || name.length > 80 || /[\r\n]/.test(text)) {
        appendAssistant(roofEstimate.language === "kn"
          ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ಬರೆಯಿರಿ."
          : roofEstimate.language === "roman"
            ? "Dayavittu nimma hesaru kodi."
            : "Please enter a name between 2 and 80 characters.");
        return;
      }
      setRoofEstimate({ ...roofEstimate, name, stage: "mobile" });
      appendAssistant(roofEstimate.language === "kn"
        ? "ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಏನು?"
        : roofEstimate.language === "roman"
          ? "Nimma 10-digit mobile number enu?"
          : "What is your 10-digit mobile number?");
      return;
    }

    if (roofEstimate.stage === "mobile") {
      const mobile = normalizeDigits(text).replace(/\D/g, "");
      if (!/^[6-9]\d{9}$/.test(mobile)) {
        appendAssistant(roofEstimate.language === "kn"
          ? "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಗಳ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಬರೆಯಿರಿ."
          : roofEstimate.language === "roman"
            ? "Dayavittu valid 10-digit Indian mobile number kodi."
            : "Please enter a valid 10-digit Indian mobile number.");
        return;
      }
      const nextRoof = { ...roofEstimate, mobile, stage: "confirm" };
      setRoofEstimate(nextRoof);
      appendAssistant(roofConfirmation(nextRoof));
    }
  };

  const submitRoofEstimate = async () => {
    if (!roofEstimate || roofEstimate.stage !== "confirm" || busy || roofSubmitLock.current) return;
    roofSubmitLock.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/estimate/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          requestId: roofEstimate.requestId,
          name: roofEstimate.name,
          mobile: roofEstimate.mobile,
          neededWhen: roofEstimate.neededWhen,
          consent: true,
          roofInput: roofEstimate.input,
        }),
      });
      const data = await response.json();
      if (data.saved === true) {
        if (typeof data.reference !== "string" || !data.reference) {
          throw new Error("The enquiry was saved, but its reference could not be displayed. Please call 9972587697.");
        }
        let notificationSent = data.notificationSent === true;
        if (!notificationSent) {
          if (typeof data.email?.subject !== "string" || typeof data.email?.message !== "string") {
            throw new Error("The enquiry was saved, but its email details were unavailable. Please call 9972587697.");
          }
          const delivery = await sendEnquiryEmail(data.email);
          notificationSent = delivery.sent;
          try {
            const statusResponse = await fetch("/api/estimate/notification", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ requestId: roofEstimate.requestId, sent: notificationSent }),
            });
            if (!statusResponse.ok) {
              console.error("Roof enquiry notification status could not be recorded.", {
                status: statusResponse.status,
              });
            }
          } catch (statusError) {
            console.error(
              "Roof enquiry notification status request failed:",
              statusError instanceof Error ? statusError.name : "Unknown status error",
            );
          }
        }
        setRoofEstimate({ ...roofEstimate, stage: "done" });
        appendAssistant(roofSavedMessage(roofEstimate.language, data.reference, notificationSent));
        return;
      }
      if (!response.ok || data.ok !== true) throw new Error(data.error || "Your enquiry could not be submitted.");
      if (typeof data.reference !== "string" || !data.reference) throw new Error("The enquiry reference was missing.");
      setRoofEstimate({ ...roofEstimate, stage: "done" });
      appendAssistant(roofSavedMessage(roofEstimate.language, data.reference, true));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Your enquiry could not be submitted.");
    } finally {
      roofSubmitLock.current = false;
      setBusy(false);
    }
  };

  const cancelRoofEstimate = () => {
    if (!roofEstimate) return;
    const language = roofEstimate.language;
    setRoofEstimate(null);
    setMeasurementUnit("");
    setError("");
    appendAssistant(language === "kn"
      ? "ಸರಿ, ಈ ಅಂದಾಜು ವಿನಂತಿಯನ್ನು ಸಲ್ಲಿಸಲಿಲ್ಲ."
      : language === "roman"
        ? "Sari, ee estimate request submit maadilla."
        : "Okay, this estimate enquiry was not submitted.");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy || quoteSaved || roofEstimate?.stage === "done") return;
    const unit = measurementUnit;

    setInput("");
    setError("");
    const history = [...messages, { role: "user", content: text }];
    setMessages(history);

    if (roofEstimate) {
      await answerRoofEstimate(text, unit);
      return;
    }

    if (quote) {
      sendQuoteMessage(text, history);
      return;
    }

    if (hasRoofEstimateIntent(text)) {
      await startRoofEstimate(history);
      return;
    }

    if (hasQuoteIntent(text)) {
      startQuote(history);
      return;
    }

    await sendChatMessage(history);
  };

  const beginQuote = () => {
    if (busy || quote || roofEstimate) return;
    startQuote(messages);
  };

  const beginRoofEstimate = () => {
    if (busy || quote || roofEstimate) return;
    startRoofEstimate(messages);
  };

  const confirmQuote = async () => {
    if (!quote || busy || quoteSaved) return;
    const validation = validateQuote(quote);
    if (validation.invalidField) {
      appendAssistant(fieldPrompts[quoteLanguage][validation.invalidField]);
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmed: true, quote: validation.quote }),
      });
      const data = await response.json();
      if (
        !response.ok
        || data.ok !== true
        || typeof data.email?.subject !== "string"
        || typeof data.email?.message !== "string"
      ) {
        throw new Error(data.error || "The quotation could not be submitted.");
      }
      const delivery = await sendEnquiryEmail(data.email);
      if (!delivery.sent) throw new Error(delivery.error);

      setQuoteSaved(true);
      appendAssistant(
        quoteLanguage === "kn"
          ? "ಧನ್ಯವಾದಗಳು. ಮಾಲೀಕರು ಈ quotation ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ. ಫೋಟೋಗಳನ್ನು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಬಹುದು."
          : quoteLanguage === "roman"
            ? "Dhanyavaadagalu. Owner ee quotation bagge nimmanna contact maaduttare. Photos-na WhatsApp moolaka kalisabahudu."
            : "Thank you. The owner will contact you about this quotation. You can send photos on WhatsApp.",
      );
    } catch (requestError) {
      setError(requestError.message || "The quotation could not be submitted. Please call 9972587697.");
    } finally {
      setBusy(false);
    }
  };

  const cancelQuote = () => {
    setQuote(null);
    setQuoteSaved(false);
    setError("");
    appendAssistant(
      quoteLanguage === "kn"
        ? "ಸರಿ, ಈ quotation ವಿವರಗಳನ್ನು ಉಳಿಸಿಲ್ಲ."
        : quoteLanguage === "roman"
          ? "Sari, ee quotation details save maadilla."
          : "Okay, these quotation details have not been saved.",
    );
  };

  const isConfirming = quote && !quoteSaved && !validateQuote(quote).invalidField;
  const showMaterialChoices = quote && !quoteSaved && validateQuote(quote).invalidField === "material";
  const isRoofConfirming = roofEstimate?.stage === "confirm";
  const isRoofEstimateBlocked = roofEstimate?.stage === "estimate-failed";
  const roofEstimateDone = roofEstimate?.stage === "done";
  const activeRoofField = roofEstimate?.stage === "details" ? roofFieldOrder[roofEstimate.step] : "";
  const activeQuoteField = quote && !quoteSaved ? validateQuote(quote).invalidField : "";
  const inputMode = ["length", "width", "height", "slope"].includes(activeRoofField)
    ? "decimal"
    : activeRoofField === "openSides" || roofEstimate?.stage === "mobile" || activeQuoteField === "mobile"
      ? "numeric"
      : "text";
  const measurementUnits = ["length", "width", "height"].includes(activeRoofField)
    ? [["", "Unit"], ["ft", "ft"], ["m", "m"]]
    : activeRoofField === "slope"
      ? [["", "Unit"], ["degrees", "Degrees"], ["%", "%"]]
      : [];

  return (
    <div className="customer-chat">
      {isOpen && (
        <section className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-header">
            <div>
              <strong id="chat-title">Hassan Engineering Works</strong>
              <span>Customer assistant</span>
            </div>
            <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setIsOpen(false)}>×</button>
          </header>
          <div className="chat-messages" ref={messageListRef} aria-live="polite">
            {messages.map((message, index) => (
              <p className={`chat-message chat-message--${message.role}`} key={`${index}-${message.content.slice(0, 18)}`}>
                {message.content}
              </p>
            ))}
            {quoteSaved && (
              <a className="chat-whatsapp-link" href={makeWhatsAppUrl()} target="_blank" rel="noreferrer">
                Send photos on WhatsApp: {siteData.whatsappNumber}
              </a>
            )}
            {busy && <p className="chat-status" role="status">One moment…</p>}
          </div>
          {error && <p className="chat-error" role="alert">{error}</p>}
          {quote && !quoteSaved && (
            <div className="chat-quote-actions">
              {showMaterialChoices && (
                <div className="chat-material-options" aria-label="Choose material">
                  {[
                    ["MS", "MS"],
                    [
                      "Stainless steel",
                      quoteLanguage === "kn" ? "ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್ / SS" : quoteLanguage === "roman" ? "Stainless steel / SS" : "Stainless steel / SS",
                    ],
                    [
                      "Not sure",
                      quoteLanguage === "kn" ? "ಖಚಿತವಿಲ್ಲ" : quoteLanguage === "roman" ? "Gotthilla" : "Not sure",
                    ],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      disabled={busy}
                      onClick={() => {
                        const nextQuote = { ...quote, material: value };
                        setQuote(nextQuote);
                        if (!validateQuote(nextQuote).invalidField) appendAssistant(quoteSummary(nextQuote, quoteLanguage));
                        else appendAssistant(fieldPrompts[quoteLanguage][validateQuote(nextQuote).invalidField]);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {isConfirming && (
                <div className="chat-confirm-options">
                  <button type="button" disabled={busy} onClick={confirmQuote}>
                    {quoteLanguage === "kn" ? "ವಿವರಗಳನ್ನು ದೃಢೀಕರಿಸಿ" : quoteLanguage === "roman" ? "Details confirm maadi" : "Confirm details"}
                  </button>
                  <button type="button" disabled={busy} onClick={cancelQuote}>
                    {quoteLanguage === "kn" ? "ರದ್ದುಮಾಡಿ" : quoteLanguage === "roman" ? "Cancel" : "Cancel"}
                  </button>
                </div>
              )}
            </div>
          )}
          {isRoofConfirming && (
            <div className="chat-quote-actions">
              <div className="chat-confirm-options">
                <button type="button" disabled={busy} onClick={submitRoofEstimate}>
                  {roofEstimate.language === "kn" ? "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ" : roofEstimate.language === "roman" ? "Confirm maadi mattu kalisi" : "Confirm and send"}
                </button>
                <button type="button" disabled={busy} onClick={cancelRoofEstimate}>
                  {roofEstimate.language === "kn" ? "ರದ್ದುಮಾಡಿ" : roofEstimate.language === "roman" ? "Cancel" : "Cancel"}
                </button>
              </div>
            </div>
          )}
          {isRoofEstimateBlocked && (
            <div className="chat-quote-actions">
              <div className="chat-confirm-options">
                <button type="button" disabled={busy} onClick={() => calculateRoof(roofEstimate, roofEstimate.input)}>Try calculation again</button>
                <button type="button" disabled={busy} onClick={cancelRoofEstimate}>Cancel</button>
              </div>
            </div>
          )}
          {!quoteSaved && !roofEstimateDone && (
            <form className="chat-input-form" onSubmit={handleSubmit}>
              {measurementUnits.length > 0 && (
                <select
                  aria-label={activeRoofField === "slope" ? "Slope unit" : "Measurement unit"}
                  value={measurementUnit}
                  onChange={(event) => setMeasurementUnit(event.target.value)}
                >
                  {measurementUnits.map(([value, label]) => <option key={`${value}-${label}`} value={value}>{label}</option>)}
                </select>
              )}
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                inputMode={inputMode}
                autoComplete="off"
                enterKeyHint="send"
                placeholder={quote || roofEstimate ? "Type your answer…" : "Ask a question…"}
                aria-label={quote || roofEstimate ? "Estimate or quotation answer" : "Ask a question"}
                disabled={busy || isConfirming || isRoofConfirming || isRoofEstimateBlocked}
              />
              <button type="submit" disabled={busy || isConfirming || isRoofConfirming || isRoofEstimateBlocked || !input.trim()}>Send</button>
            </form>
          )}
          {!quote && !roofEstimate && (
            <div className="chat-shortcuts">
              <button type="button" disabled={busy} onClick={beginQuote}>Request a quote</button>
              <button type="button" disabled={busy} onClick={beginRoofEstimate}>Roof estimate</button>
              <a href={siteData.phoneLink}>Call 9972587697</a>
            </div>
          )}
        </section>
      )}
      <button
        className={`chat-launcher${isOpen ? " chat-launcher--open" : ""}`}
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close customer chatbot" : "Open customer chatbot"}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <span className="chat-launcher-close" aria-hidden="true">×</span>
        ) : (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M20 11.5a7.5 7.5 0 0 1-11.1 6.56L4 20l1.94-4.08A7.5 7.5 0 1 1 20 11.5Z" />
              <circle cx="9" cy="11.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="15" cy="11.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Chatbot</span>
          </>
        )}
      </button>
      <a
        className="whatsapp-float"
        href={makeWhatsAppUrl(siteData.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20.1 11.6a8.4 8.4 0 0 1-12.5 7.3L3 20l1.2-4.3A8.4 8.4 0 1 1 20.1 11.6Z" />
          <path d="M8.3 7.3c-.2-.4-.5-.4-.7-.4H7c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2s.8 2.2.9 2.4c.1.2 1.6 2.4 3.8 3.4s2.8.8 3.3.7c.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.6-.4-.3-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5.1-.2.1-.3 0-.5-.1-.2-.6-1.3-.8-1.7-.2-.5-.5-.5-.7-.5Z" />
        </svg>
        <span className="whatsapp-float-label" aria-hidden="true">Chat on WhatsApp</span>
      </a>
    </div>
  );
}

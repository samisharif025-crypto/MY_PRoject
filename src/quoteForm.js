export const quoteWorkTypes = Object.freeze([
  "Gate",
  "Window grill",
  "Railing",
  "Rolling shutter",
  "Roofing shed",
  "Fabrication",
  "Repair",
]);

function normalizeSingleLine(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export function validateQuoteForm(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Invalid form submission." };
  }

  const name = normalizeSingleLine(input.name);
  const mobile = typeof input.mobile === "string" ? input.mobile.trim() : "";
  const place = normalizeSingleLine(input.place);
  const work = normalizeSingleLine(input.work);
  const dimensions = normalizeSingleLine(input.dimensions);
  const material = normalizeSingleLine(input.material);
  const neededWhen = normalizeSingleLine(input.neededWhen);
  const details = input.details === undefined || input.details === null
    ? ""
    : typeof input.details === "string"
      ? input.details.trim()
      : null;
  const website = input.website === undefined
    ? ""
    : typeof input.website === "string"
      ? input.website.trim()
      : null;

  if (website === null || website) return { error: "Invalid form submission." };
  if (!name) return { error: "Please enter your name." };
  if (name.length > 80) return { error: "Name must be 80 characters or fewer." };
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { error: "Enter a valid 10-digit Indian mobile number." };
  }
  if (!place) return { error: "Please enter your place or area." };
  if (place.length > 120) return { error: "Place or area must be 120 characters or fewer." };
  if (!quoteWorkTypes.includes(work)) return { error: "Select a type of work." };
  if (dimensions.length > 100) return { error: "Size or measurements must be 100 characters or fewer." };
  if (!["", "MS", "Stainless steel", "Not sure"].includes(material)) {
    return { error: "Select a valid material." };
  }
  if (neededWhen.length > 100) return { error: "When needed must be 100 characters or fewer." };
  if (details === null || details.length > 2000) {
    return { error: "Details must be 2000 characters or fewer." };
  }
  if (input.contactConsent !== true) {
    return { error: "Please allow us to contact you about this enquiry." };
  }

  return {
    data: {
      name,
      mobile,
      place,
      work,
      dimensions,
      material,
      neededWhen,
      details,
      contactConsent: true,
    },
  };
}

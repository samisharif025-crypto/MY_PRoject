export const emptyRoofSettings = Object.freeze({
  roofDesign: "",
  slopeAxis: "",
  overhangFt: null,
  postsByOpenSides: [null, null, null, null, null],
  sheetOptions: [],
  pipeOptions: [],
  rafterSpacingFt: null,
  purlinSpacingFt: null,
  postLengthFt: null,
  sheetWastePercent: null,
  pipeWastePercent: null,
  screwDensityPerSqFt: null,
  screwWastePercent: null,
  screwPriceLow: null,
  screwPriceHigh: null,
  laborLowPerSqFt: null,
  laborHighPerSqFt: null,
  transportLow: null,
  transportHigh: null,
});

const numericSettings = {
  overhangFt: { min: 0 },
  rafterSpacingFt: { min: 0, exclusive: true },
  purlinSpacingFt: { min: 0, exclusive: true },
  postLengthFt: { min: 0, exclusive: true },
  sheetWastePercent: { min: 0, max: 100 },
  pipeWastePercent: { min: 0, max: 100 },
  screwDensityPerSqFt: { min: 0, exclusive: true },
  screwWastePercent: { min: 0, max: 100 },
  screwPriceLow: { min: 0 },
  screwPriceHigh: { min: 0 },
  laborLowPerSqFt: { min: 0 },
  laborHighPerSqFt: { min: 0 },
  transportLow: { min: 0 },
  transportHigh: { min: 0 },
};

function optionalNumber(value, field, constraints, errors) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  const belowMinimum = constraints.exclusive ? number <= constraints.min : number < constraints.min;
  if (!Number.isFinite(number) || belowMinimum || (constraints.max !== undefined && number > constraints.max)) {
    errors.push(`${field} is outside its allowed range.`);
    return null;
  }
  return number;
}

function normalizeOptions(value, kind, errors) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > 20) {
    errors.push(`${kind} options must be a list of no more than 20 items.`);
    return [];
  }

  return value.flatMap((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${kind} option ${index + 1} is invalid.`);
      return [];
    }

    const name = typeof item.name === "string" ? item.name.trim().replace(/\s+/g, " ") : "";
    if (!name) return [];
    if (name.length > 80) {
      errors.push(`${kind} option names must be 80 characters or fewer.`);
      return [];
    }

    const option = { name };
    const fields = kind === "Sheet"
      ? [
          ["coverWidthFt", { min: 0, exclusive: true }],
          ["maxLengthFt", { min: 0, exclusive: true }],
          ["endLapFt", { min: 0 }],
          ["priceLowPerSqFt", { min: 0 }],
          ["priceHighPerSqFt", { min: 0 }],
        ]
      : [
          ["thicknessMm", { min: 0, exclusive: true }],
          ["priceLowPerFt", { min: 0 }],
          ["priceHighPerFt", { min: 0 }],
        ];
    for (const [field, constraints] of fields) {
      option[field] = optionalNumber(item[field], `${kind} ${field}`, constraints, errors);
    }
    return [option];
  });
}

export function normalizeRoofSettings(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Settings must be an object." };
  }

  const errors = [];
  const settings = { ...emptyRoofSettings };
  const roofDesign = input.roofDesign === undefined || input.roofDesign === null ? "" : input.roofDesign;
  const slopeAxis = input.slopeAxis === undefined || input.slopeAxis === null ? "" : input.slopeAxis;
  if (roofDesign !== "" && roofDesign !== "single-slope") errors.push("Only the configured single-slope design is supported.");
  if (slopeAxis !== "" && !["length", "width"].includes(slopeAxis)) errors.push("Slope direction must be length or width.");
  settings.roofDesign = roofDesign === "single-slope" ? roofDesign : "";
  settings.slopeAxis = ["length", "width"].includes(slopeAxis) ? slopeAxis : "";

  for (const [field, constraints] of Object.entries(numericSettings)) {
    settings[field] = optionalNumber(input[field], field, constraints, errors);
  }

  const rawPostCounts = input.postsByOpenSides;
  if (rawPostCounts === undefined || rawPostCounts === null) {
    settings.postsByOpenSides = [...emptyRoofSettings.postsByOpenSides];
  } else if (!Array.isArray(rawPostCounts) || rawPostCounts.length !== 5) {
    errors.push("Post counts must contain one entry for each open-side count from 0 to 4.");
  } else {
    settings.postsByOpenSides = rawPostCounts.map((count, openSides) => {
      const normalized = optionalNumber(count, `posts for ${openSides} open sides`, { min: 0 }, errors);
      if (normalized !== null && !Number.isInteger(normalized)) {
        errors.push(`Posts for ${openSides} open sides must be a whole number.`);
        return null;
      }
      return normalized;
    });
  }

  settings.sheetOptions = normalizeOptions(input.sheetOptions, "Sheet", errors);
  settings.pipeOptions = normalizeOptions(input.pipeOptions, "Pipe", errors);
  for (const options of [settings.sheetOptions, settings.pipeOptions]) {
    const names = options.map((option) => option.name.toLowerCase());
    if (new Set(names).size !== names.length) errors.push("Option names must be unique within each material list.");
  }

  for (const option of settings.sheetOptions) {
    if (option.priceLowPerSqFt !== null && option.priceHighPerSqFt !== null && option.priceLowPerSqFt > option.priceHighPerSqFt) {
      errors.push(`${option.name}: low rate cannot exceed high rate.`);
    }
    if (option.maxLengthFt !== null && option.endLapFt !== null && option.endLapFt >= option.maxLengthFt) {
      errors.push(`${option.name}: sheet end lap must be shorter than the maximum sheet length.`);
    }
  }
  for (const option of settings.pipeOptions) {
    if (option.priceLowPerFt !== null && option.priceHighPerFt !== null && option.priceLowPerFt > option.priceHighPerFt) {
      errors.push(`${option.name}: low rate cannot exceed high rate.`);
    }
  }

  if (settings.screwPriceLow !== null && settings.screwPriceHigh !== null && settings.screwPriceLow > settings.screwPriceHigh) {
    errors.push("Low screw rate cannot exceed high screw rate.");
  }
  if (settings.laborLowPerSqFt !== null && settings.laborHighPerSqFt !== null && settings.laborLowPerSqFt > settings.laborHighPerSqFt) {
    errors.push("Low labor rate cannot exceed high labor rate.");
  }
  if (settings.transportLow !== null && settings.transportHigh !== null && settings.transportLow > settings.transportHigh) {
    errors.push("Low transport rate cannot exceed high transport rate.");
  }

  return errors.length ? { error: errors.join(" ") } : { settings };
}

export function parseLengthInFeet(value) {
  if (typeof value !== "string") return null;
  const text = normalizeDigits(value).trim();
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(ft|feet|foot|ಅಡಿ|m|metre|meter|metres|meters|ಮೀಟರ್|ಮೀಟರು|ಮೀ)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const isMetres = /^m/i.test(unit) || ["ಮೀಟರ್", "ಮೀಟರು", "ಮೀ"].includes(unit);
  const feet = isMetres ? amount * 3.280839895 : amount;
  return Number.isFinite(feet) && feet > 0 && feet <= 1000 ? feet : null;
}

export function normalizeDigits(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[೦-೯]/g, (digit) => String(digit.charCodeAt(0) - 0x0ce6));
}

export function parseSlopeDegrees(value) {
  if (typeof value !== "string") return null;
  const text = normalizeDigits(value).trim();
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(degrees?|deg|°|%|ಡಿಗ್ರಿ|ಡಿಗ್ರಿಗಳು|ಶೇಕಡಾ|ಶೇಕಡಾವಾರು)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const isPercent = ["%", "ಶೇಕಡಾ", "ಶೇಕಡಾವಾರು"].includes(unit);
  const degrees = isPercent
    ? Math.atan(amount / 100) * (180 / Math.PI)
    : amount;
  return Number.isFinite(degrees) && degrees > 0 && degrees < 89 ? degrees : null;
}

function settingsMissing(settings, sheet, pipe, openSides) {
  const missing = [];
  const required = [
    "roofDesign",
    "slopeAxis",
    "overhangFt",
    "rafterSpacingFt",
    "purlinSpacingFt",
    "sheetWastePercent",
    "pipeWastePercent",
    "screwDensityPerSqFt",
    "screwWastePercent",
    "screwPriceLow",
    "screwPriceHigh",
    "laborLowPerSqFt",
    "laborHighPerSqFt",
    "transportLow",
    "transportHigh",
  ];
  for (const field of required) {
    if (settings[field] === null || settings[field] === "") missing.push(field);
  }
  const postCount = settings.postsByOpenSides[openSides];
  if (postCount === null) missing.push(`posts for ${openSides} open sides`);
  if (postCount > 0 && settings.postLengthFt === null) missing.push("postLengthFt");
  if (!sheet) {
    missing.push("selected sheet option");
  } else {
    for (const field of ["coverWidthFt", "maxLengthFt", "endLapFt", "priceLowPerSqFt", "priceHighPerSqFt"]) {
      if (sheet[field] === null) missing.push(`sheet ${field}`);
    }
  }
  if (!pipe) {
    missing.push("selected pipe option");
  } else {
    for (const field of ["thicknessMm", "priceLowPerFt", "priceHighPerFt"]) {
      if (pipe[field] === null) missing.push(`pipe ${field}`);
    }
  }
  return missing;
}

export function calculateRoofEstimate(input, rawSettings) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Roof details are required." };
  }
  const settingsResult = normalizeRoofSettings(rawSettings || {});
  if (settingsResult.error) return { error: settingsResult.error };
  const settings = settingsResult.settings;
  const lengthFt = parseLengthInFeet(input?.length);
  const widthFt = parseLengthInFeet(input?.width);
  const heightFt = parseLengthInFeet(input?.height);
  const slopeDegrees = parseSlopeDegrees(input?.slope);
  const openSidesText = typeof input.openSides === "string" ? normalizeDigits(input.openSides).trim() : "";
  const openSides = Number(openSidesText);
  const location = typeof input.location === "string" ? input.location.trim().replace(/\s+/g, " ") : "";
  const sheetType = typeof input.sheetType === "string" ? input.sheetType.trim() : "";
  const pipeOption = typeof input.pipeOption === "string" ? input.pipeOption.trim() : "";

  if (!lengthFt || !widthFt || !heightFt || !slopeDegrees) {
    return { error: "Enter valid length, width, height, and slope with units." };
  }
  if (!/^[0-4]$/.test(openSidesText) || !Number.isInteger(openSides)) {
    return { error: "Open sides must be a whole number from 0 to 4." };
  }
  if (!location || location.length > 120) return { error: "Enter a location of 120 characters or fewer." };
  if (!sheetType || sheetType.length > 80 || !pipeOption || pipeOption.length > 80) {
    return { error: "Enter a sheet type and pipe size/thickness, or say not sure." };
  }

  const sheet = /^not sure$/i.test(sheetType)
    ? undefined
    : settings.sheetOptions.find((option) => option.name.toLowerCase() === sheetType.toLowerCase());
  const pipe = /^not sure$/i.test(pipeOption)
    ? undefined
    : settings.pipeOptions.find((option) => option.name.toLowerCase() === pipeOption.toLowerCase());
  const missing = settingsMissing(settings, sheet, pipe, openSides);

  if (missing.some((field) => ["roofDesign", "slopeAxis", "overhangFt"].includes(field))) {
    return {
      complete: false,
      missing,
    };
  }

  const runFt = (settings.slopeAxis === "length" ? lengthFt : widthFt) + 2 * settings.overhangFt;
  const ridgeFt = (settings.slopeAxis === "length" ? widthFt : lengthFt) + 2 * settings.overhangFt;
  const slopeRunFt = runFt / Math.cos(slopeDegrees * Math.PI / 180);
  const areaSqFt = slopeRunFt * ridgeFt;
  const highSideHeightFt = heightFt + (settings.slopeAxis === "length" ? lengthFt : widthFt)
    * Math.tan(slopeDegrees * Math.PI / 180);

  const geometry = {
    areaSqFt: Math.round(areaSqFt * 10) / 10,
    slopeRunFt: Math.round(slopeRunFt * 100) / 100,
    ridgeFt: Math.round(ridgeFt * 100) / 100,
    highSideHeightFt: Math.round(highSideHeightFt * 100) / 100,
    openSides,
    location,
  };

  if (missing.length) return { ...geometry, complete: false, missing };

  const sheetsAcross = Math.ceil(ridgeFt / sheet.coverWidthFt);
  const sheetSegments = Math.max(
    1,
    Math.ceil((slopeRunFt - sheet.endLapFt) / (sheet.maxLengthFt - sheet.endLapFt)),
  );
  const sheetCount = Math.ceil(sheetsAcross * sheetSegments * (1 + settings.sheetWastePercent / 100));
  const rafterCount = Math.ceil(ridgeFt / settings.rafterSpacingFt) + 1;
  const purlinRows = Math.ceil(slopeRunFt / settings.purlinSpacingFt) + 1;
  const postCount = settings.postsByOpenSides[openSides];
  const pipeLengthFt = (
    rafterCount * slopeRunFt
    + purlinRows * ridgeFt
    + (postCount > 0 ? postCount * settings.postLengthFt : 0)
  ) * (1 + settings.pipeWastePercent / 100);
  const screwCount = Math.ceil(
    areaSqFt * settings.screwDensityPerSqFt * (1 + settings.screwWastePercent / 100),
  );
  const sheetAreaWithWaste = areaSqFt * (1 + settings.sheetWastePercent / 100);
  const low = sheetAreaWithWaste * sheet.priceLowPerSqFt
    + pipeLengthFt * pipe.priceLowPerFt
    + screwCount * settings.screwPriceLow
    + areaSqFt * settings.laborLowPerSqFt
    + settings.transportLow;
  const high = sheetAreaWithWaste * sheet.priceHighPerSqFt
    + pipeLengthFt * pipe.priceHighPerFt
    + screwCount * settings.screwPriceHigh
    + areaSqFt * settings.laborHighPerSqFt
    + settings.transportHigh;

  return {
    ...geometry,
    complete: true,
    materials: {
      sheetLengthFt: Math.round(slopeRunFt * 100) / 100,
      sheets: sheetCount,
      rafters: rafterCount,
      purlinRows,
      posts: postCount,
      pipesLengthFt: Math.ceil(pipeLengthFt * 10) / 10,
      screws: screwCount,
    },
    priceRangeInr: {
      low: Math.round(low),
      high: Math.round(high),
    },
    currency: "INR",
  };
}

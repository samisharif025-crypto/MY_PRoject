import test from "node:test";
import assert from "node:assert/strict";
import { calculateRoofEstimate, normalizeDigits, normalizeRoofSettings, parseLengthInFeet, parseSlopeDegrees } from "./roofEstimate.js";

const testRoof = {
  length: "20 ft",
  width: "30 ft",
  height: "10 ft",
  slope: "10 degrees",
  sheetType: "Colour-coated metal",
  pipeOption: "MS 40x40x2 mm",
  openSides: "4",
  location: "Hassan",
};

const completeSettings = {
  roofDesign: "single-slope",
  slopeAxis: "length",
  overhangFt: 1,
  sheetOptions: [{
    name: "Colour-coated metal",
    coverWidthFt: 3,
    maxLengthFt: 30,
    endLapFt: 0,
    priceLowPerSqFt: 10,
    priceHighPerSqFt: 12,
  }],
  pipeOptions: [{
    name: "MS 40x40x2 mm",
    thicknessMm: 2,
    priceLowPerFt: 5,
    priceHighPerFt: 6,
  }],
  rafterSpacingFt: 4,
  purlinSpacingFt: 4,
  postsByOpenSides: [null, 1, 2, 3, 4],
  postLengthFt: 10,
  sheetWastePercent: 10,
  pipeWastePercent: 10,
  screwDensityPerSqFt: 2,
  screwWastePercent: 10,
  screwPriceLow: 0.2,
  screwPriceHigh: 0.3,
  laborLowPerSqFt: 1,
  laborHighPerSqFt: 2,
  transportLow: 100,
  transportHigh: 200,
};

test("parses explicit feet/metres and degree/percent slopes", () => {
  assert.equal(parseLengthInFeet("20 ft"), 20);
  assert.ok(Math.abs(parseLengthInFeet("6.096 m") - 20) < 0.000001);
  assert.equal(parseLengthInFeet("೨೦ ಅಡಿ"), 20);
  assert.equal(parseLengthInFeet("20"), null);
  assert.equal(parseSlopeDegrees("10 degrees"), 10);
  assert.equal(parseSlopeDegrees("೧೦ ಡಿಗ್ರಿ"), 10);
  assert.ok(Math.abs(parseSlopeDegrees("10%") - 5.710593) < 0.00001);
  assert.equal(parseSlopeDegrees("10"), null);
  assert.equal(normalizeDigits("೪"), "4");
});

test("calculates roof area from the provided 20 x 30 ft test geometry", () => {
  const result = calculateRoofEstimate(testRoof, {
    roofDesign: "single-slope",
    slopeAxis: "length",
    overhangFt: 1,
  });

  assert.equal(result.complete, false);
  assert.equal(result.areaSqFt, 714.9);
  assert.equal(result.slopeRunFt, 22.34);
  assert.equal(result.ridgeFt, 32);
  assert.equal(result.highSideHeightFt, 13.53);
  assert.ok(result.missing.includes("selected sheet option"));
  assert.equal(result.materials, undefined);
  assert.equal(result.priceRangeInr, undefined);
});

test("does not produce material quantities or a price when owner rules are unset", () => {
  const result = calculateRoofEstimate(testRoof, {});
  assert.equal(result.complete, false);
  assert.equal(result.areaSqFt, undefined);
  assert.ok(result.missing.includes("roofDesign"));
  assert.ok(result.missing.includes("slopeAxis"));
  assert.ok(result.missing.includes("overhangFt"));
  assert.equal(result.priceRangeInr, undefined);
});

test("calculates quantities and a price range only from explicit owner rules", () => {
  const result = calculateRoofEstimate(testRoof, completeSettings);

  assert.equal(result.complete, true);
  assert.equal(result.materials.sheets, 13);
  assert.equal(result.materials.rafters, 9);
  assert.equal(result.materials.purlinRows, 7);
  assert.equal(result.materials.posts, 4);
  assert.equal(result.materials.screws, 1573);
  assert.ok(result.priceRangeInr.low < result.priceRangeInr.high);
});

test("does not assume zero posts when the selected open-side count is unset", () => {
  const roof = { ...testRoof, openSides: "0" };
  const settings = { ...completeSettings, postsByOpenSides: [null, 1, 2, 3, 4] };
  const result = calculateRoofEstimate(roof, settings);

  assert.equal(result.complete, false);
  assert.ok(result.missing.includes("posts for 0 open sides"));
  assert.equal(result.materials, undefined);
  assert.equal(result.priceRangeInr, undefined);
});

test("accepts an explicitly configured zero post count without requiring a post length", () => {
  const roof = { ...testRoof, openSides: "0" };
  const settings = {
    ...completeSettings,
    postsByOpenSides: [0, 1, 2, 3, 4],
    postLengthFt: null,
  };
  const result = calculateRoofEstimate(roof, settings);

  assert.equal(result.complete, true);
  assert.equal(result.materials.posts, 0);
});

test("does not show a total when any required rate is blank", () => {
  const settings = { ...completeSettings, laborHighPerSqFt: null };
  const result = calculateRoofEstimate(testRoof, settings);

  assert.equal(result.complete, false);
  assert.ok(result.missing.includes("laborHighPerSqFt"));
  assert.equal(result.materials, undefined);
  assert.equal(result.priceRangeInr, undefined);
});

test("rejects unsafe or invalid owner rates rather than silently normalizing them", () => {
  const result = normalizeRoofSettings({
    sheetOptions: [{
      name: "Colour-coated metal",
      coverWidthFt: 3,
      maxLengthFt: 30,
      endLapFt: 0,
      priceLowPerSqFt: 100,
      priceHighPerSqFt: 90,
    }],
  });
  assert.match(result.error, /low rate cannot exceed high rate/);
});

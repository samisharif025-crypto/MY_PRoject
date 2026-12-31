import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { featuredDesignIdeas, galleryCategories, getDesignByAssetId } from "./gallery.js";

test("gallery keeps the required categories and category-specific concepts together", () => {
  assert.deepEqual(
    galleryCategories.map((category) => category.name),
    [
      "Gate Fabrication",
      "Welding Works",
      "Steel Fabrication",
      "Grill and Railing Works",
      "Roofing Shed Works",
    ],
  );

  const allDesigns = galleryCategories.flatMap((category) => category.designs);
  assert.equal(allDesigns.length, 34);
  assert.equal(new Set(allDesigns.map((design) => design.id)).size, allDesigns.length);
  assert.deepEqual(galleryCategories.map((category) => category.designs.length), [9, 3, 13, 4, 5]);

  for (const category of galleryCategories) {
    for (const design of category.designs) {
      assert.equal(design.categoryId, category.id);
      assert.match(design.thumbnail, /\.webp$/);
      assert.match(design.fullImage, /\.(jpeg|webp)$/);
      assert.equal(design.isConceptIllustration, true);
      assert.ok(existsSync(path.join(process.cwd(), "public", design.thumbnail.slice(1))));
      assert.ok(existsSync(path.join(process.cwd(), "public", design.fullImage.slice(1))));
    }

    if (category.designs.length) {
      assert.ok(category.designs.some((design) => design.thumbnail === category.coverImage));
    } else {
      assert.equal(category.coverImage, null);
    }
  }
});

test("featured design ideas use the intended gate, grill, railing, and shed concepts", () => {
  assert.deepEqual(
    featuredDesignIdeas.map(({ design, serviceIndex }) => [design.assetId, serviceIndex]),
    [
      ["concept-35", 0],
      ["concept-31", 1],
      ["concept-30", 2],
      ["concept-28", 4],
    ],
  );
  assert.equal(getDesignByAssetId("missing-design"), null);
});

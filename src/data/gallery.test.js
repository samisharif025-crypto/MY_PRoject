import assert from "node:assert/strict";
import test from "node:test";
import { galleryCategories } from "./gallery.js";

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
  assert.equal(allDesigns.length, 24);
  assert.equal(new Set(allDesigns.map((design) => design.id)).size, allDesigns.length);

  for (const category of galleryCategories) {
    for (const design of category.designs) {
      assert.equal(design.categoryId, category.id);
      assert.match(design.thumbnail, /\.webp$/);
      assert.match(design.fullImage, /\.jpeg$/);
      assert.equal(design.isConceptIllustration, true);
    }

    if (category.designs.length) {
      assert.ok(category.designs.some((design) => design.thumbnail === category.coverImage));
    } else {
      assert.equal(category.coverImage, null);
    }
  }
});

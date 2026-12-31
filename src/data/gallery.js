const categoryDefinitions = [
  { id: "gate-fabrication", name: "Gate Fabrication", coverDesignId: "concept-34" },
  { id: "welding-works", name: "Welding Works", coverDesignId: "ai-workshop-01" },
  { id: "steel-fabrication", name: "Steel Fabrication", coverDesignId: "ai-workshop-03" },
  { id: "grill-railing-works", name: "Grill and Railing Works", coverDesignId: "concept-29" },
  { id: "roofing-shed-works", name: "Roofing Shed Works", coverDesignId: "concept-27" },
];

const designDetails = [
  ["01", "welding-works", "metal cutting and fabrication in a workshop"],
  ["02", "gate-fabrication", "finishing an ornate metal entrance gate"],
  ["03", "steel-fabrication", "drilling a steel section"],
  ["04", "gate-fabrication", "welding a metal entrance gate"],
  ["05", "steel-fabrication", "grinding a metal frame"],
  ["06", "gate-fabrication", "installing a metal gate at an entrance"],
  ["07", "gate-fabrication", "welding an ornamental gate"],
  ["08", "gate-fabrication", "fabricating a decorative metal gate"],
  ["09", "gate-fabrication", "finishing a decorative metal gate"],
  ["10", "steel-fabrication", "welding a structural steel frame"],
  ["11", "steel-fabrication", "assembling metal sections in a workshop"],
  ["12", "steel-fabrication", "welding a large metal panel"],
  ["13", "welding-works", "working on a rolling shutter mechanism"],
  ["14", "welding-works", "repairing a metal shutter"],
  ["17", "steel-fabrication", "welding a large metal frame"],
  ["18", "steel-fabrication", "welding a vehicle bed frame"],
  ["19", "steel-fabrication", "grinding a fabricated steel frame"],
  ["20", "steel-fabrication", "welding a vehicle platform"],
  ["21", "steel-fabrication", "fitting panels to a metal vehicle body"],
  ["22", "steel-fabrication", "welding beneath a vehicle frame"],
  ["23", "steel-fabrication", "welding a metal vehicle structure"],
  ["24", "roofing-shed-works", "placing metal roofing sheets"],
  ["25", "roofing-shed-works", "fastening roofing sheets to a frame"],
  ["26", "roofing-shed-works", "a steel roof-frame structure"],
];

const additionalDesignDetails = [
  ["concept-27", "roofing-shed-works", "a large steel-framed workshop shed with corrugated metal roofing"],
  ["concept-28", "roofing-shed-works", "a steel carport canopy beside a residence"],
  ["concept-29", "grill-railing-works", "a patterned metal balcony railing"],
  ["concept-30", "grill-railing-works", "a staircase railing with a timber handrail"],
  ["concept-31", "grill-railing-works", "a decorative metal window grille"],
  ["concept-32", "steel-fabrication", "an elevated steel support frame for a rooftop water tank"],
  ["concept-33", "gate-fabrication", "a pedestrian gate set into a masonry entrance"],
  ["concept-34", "gate-fabrication", "a double-leaf decorative steel entrance gate"],
  ["concept-35", "gate-fabrication", "a horizontal-slat sliding steel gate"],
  ["concept-36", "grill-railing-works", "a geometric metal window grille"],
];

function createDesign(assetId, categoryId, scene, index, fullImage) {
  const displayNumber = String(index + 1).padStart(2, "0");

  return {
    id: `ai-concept-${assetId}`,
    assetId,
    categoryId,
    category: categoryDefinitions.find((item) => item.id === categoryId).name,
    title: `Concept illustration ${displayNumber}`,
    thumbnail: `/images/concept-illustrations/thumbnails/${assetId}.webp`,
    fullImage,
    alt: `AI-generated concept illustration of ${scene}; not a photo of completed Hassan Engineering Works work.`,
    isConceptIllustration: true,
  };
}

const existingDesigns = designDetails.map(([fileNumber, categoryId, scene], index) => {
  const assetId = `ai-workshop-${fileNumber}`;
  return createDesign(
    assetId,
    categoryId,
    scene,
    index,
    `/images/concept-illustrations/${assetId}.jpeg`,
  );
});
const additionalDesigns = additionalDesignDetails.map(([assetId, categoryId, scene], index) => (
  createDesign(
    assetId,
    categoryId,
    scene,
    designDetails.length + index,
    `/images/concept-illustrations/${assetId}.webp`,
  )
));
const designs = [...existingDesigns, ...additionalDesigns];

export const galleryCategories = categoryDefinitions.map(({ coverDesignId, ...category }) => {
  const categoryDesigns = designs.filter((design) => design.categoryId === category.id);
  const cover = designs.find((design) => design.assetId === coverDesignId);

  return {
    ...category,
    coverImage: cover?.thumbnail || null,
    designs: categoryDesigns,
  };
});

export function getDesignByAssetId(assetId) {
  return designs.find((design) => design.assetId === assetId) || null;
}

export const featuredDesignIdeas = [
  { assetId: "concept-35", serviceIndex: 0 },
  { assetId: "concept-31", serviceIndex: 1 },
  { assetId: "concept-30", serviceIndex: 2 },
  { assetId: "concept-28", serviceIndex: 4 },
].map(({ assetId, serviceIndex }) => ({
  design: getDesignByAssetId(assetId),
  serviceIndex,
})).filter(({ design }) => design !== null);

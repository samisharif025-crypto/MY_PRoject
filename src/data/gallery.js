const categoryDefinitions = [
  { id: "gate-fabrication", name: "Gate Fabrication", coverDesignId: "02" },
  { id: "welding-works", name: "Welding Works", coverDesignId: "01" },
  { id: "steel-fabrication", name: "Steel Fabrication", coverDesignId: "03" },
  { id: "grill-railing-works", name: "Grill and Railing Works", coverDesignId: null },
  { id: "roofing-shed-works", name: "Roofing Shed Works", coverDesignId: "24" },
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

const designs = designDetails.map(([fileNumber, categoryId, scene], index) => {
  const imageBase = `/images/concept-illustrations/ai-workshop-${fileNumber}`;
  const displayNumber = String(index + 1).padStart(2, "0");

  return {
    id: `ai-concept-${fileNumber}`,
    categoryId,
    category: categoryDefinitions.find((item) => item.id === categoryId).name,
    title: `Concept illustration ${displayNumber}`,
    thumbnail: `/images/concept-illustrations/thumbnails/ai-workshop-${fileNumber}.webp`,
    fullImage: `${imageBase}.jpeg`,
    alt: `AI-generated concept illustration of ${scene}; not a photo of completed Hassan Engineering Works work.`,
    isConceptIllustration: true,
  };
});

export const galleryCategories = categoryDefinitions.map(({ coverDesignId, ...category }) => {
  const categoryDesigns = designs.filter((design) => design.categoryId === category.id);
  const cover = designs.find((design) => design.id === `ai-concept-${coverDesignId}`);

  return {
    ...category,
    coverImage: cover?.thumbnail || null,
    designs: categoryDesigns,
  };
});

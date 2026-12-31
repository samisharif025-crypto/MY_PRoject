const illustrationDetails = [
  ["01", "Welding Works", "metal cutting and fabrication in a workshop"],
  ["02", "Gate Fabrication", "finishing an ornate metal entrance gate"],
  ["03", "Steel Fabrication", "drilling a steel section"],
  ["04", "Gate Fabrication", "welding a metal entrance gate"],
  ["05", "Steel Fabrication", "grinding a metal frame"],
  ["06", "Gate Fabrication", "installing a metal gate at an entrance"],
  ["07", "Gate Fabrication", "welding an ornamental gate"],
  ["08", "Gate Fabrication", "fabricating a decorative metal gate"],
  ["09", "Gate Fabrication", "finishing a decorative metal gate"],
  ["10", "Steel Fabrication", "welding a structural steel frame"],
  ["11", "Steel Fabrication", "assembling metal sections in a workshop"],
  ["12", "Steel Fabrication", "welding a large metal panel"],
  ["13", "Welding Works", "working on a rolling shutter mechanism"],
  ["14", "Welding Works", "repairing a metal shutter"],
  ["17", "Steel Fabrication", "welding a large metal frame"],
  ["18", "Steel Fabrication", "welding a vehicle bed frame"],
  ["19", "Steel Fabrication", "grinding a fabricated steel frame"],
  ["20", "Steel Fabrication", "welding a vehicle platform"],
  ["21", "Steel Fabrication", "fitting panels to a metal vehicle body"],
  ["22", "Steel Fabrication", "welding beneath a vehicle frame"],
  ["23", "Steel Fabrication", "welding a metal vehicle structure"],
  ["24", "Roofing Shed Works", "placing metal roofing sheets"],
  ["25", "Roofing Shed Works", "fastening roofing sheets to a frame"],
  ["26", "Roofing Shed Works", "a steel roof-frame structure"],
];

export const conceptIllustrations = illustrationDetails.map(([fileNumber, category, scene], index) => {
  const displayNumber = String(index + 1).padStart(2, "0");
  return {
    id: `ai-concept-${fileNumber}`,
    title: `Concept illustration ${displayNumber}`,
    category,
    image: `/images/concept-illustrations/ai-workshop-${fileNumber}.jpeg`,
    alt: `AI-generated concept illustration of ${scene}; not a photo of completed Hassan Engineering Works work.`,
    isConceptIllustration: true,
  };
});

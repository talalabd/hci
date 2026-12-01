/**
 * data.js — Synthetic Cultural Heritage Dataset Generator (105 Records)
 * Meets Part C.2 (100+ realistic synthetic records) & Project 14 Brief (bilingual EN/UR,
 * transcripts, timed captions, audio descriptions, step-free attributes, citations).
 */

const MUSEUM_WINGS = [
  { name: "North Wing", floor: 1, x: 180, y: 140, stepFree: true, distanceMeters: 35 },
  { name: "East Wing", floor: 1, x: 560, y: 140, stepFree: true, distanceMeters: 55 },
  { name: "West Wing", floor: 2, x: 180, y: 310, stepFree: true, distanceMeters: 80 },
  { name: "South Gallery", floor: 2, x: 560, y: 310, stepFree: false, distanceMeters: 95 }
];

const CURATED_EXHIBITS = [
  {
    id: "EX-001",
    title: { en: "Fasting Siddhartha Sculpture (Gandhara)", ur: "فاسٹنگ سدھارتھ مجسمہ (گندھارا)" },
    era: "2nd Century CE",
    wing: "North Wing",
    floor: 1,
    coords: { x: 150, y: 120 },
    stepFree: true,
    status: "open",
    durationMins: 8,
    tags: ["Gandhara", "Sculpture", "Schist", "Buddhism"],
    transcript: {
      en: "Carved from dark blue-grey schist in ancient Gandhara, this masterpiece depicts Prince Siddhartha during extreme ascetic meditation before attaining enlightenment. Notice the anatomical precision of the ribcage and sunken eyes.",
      ur: "قدیم گندھارا میں گہرے نیلے سلیٹی پتھر سے تراشا گیا یہ شاہکار شہزادہ سدھارتھ کی شدید ریاضت کو ظاہر کرتا ہے۔ پسلیوں اور آنکھوں کی باریک تراش خراش قابل دید ہے۔"
    },
    audioDescription: "A 84-centimeter tall dark grey stone sculpture seated in lotus posture. Every rib, vein, and tendon on the torso is carved in deep relief, framed by an intricately patterned halo behind the bearded head.",
    captions: "[00:00] Welcome to the North Wing. [00:12] Before you stands the Fasting Siddhartha, carved in the 2nd century CE. [00:28] Hellenistic realism meets South Asian spiritual iconography.",
    citation: "Lahore & Taxila Archaeological Collection Archive, Record #GND-204 (Simulated)."
  },
  {
    id: "EX-002",
    title: { en: "Brass Celestial Astrolabe of Lahore", ur: "لاہور کا پیتل کا فلکیاتی اسطرلاب" },
    era: "17th Century CE",
    wing: "East Wing",
    floor: 1,
    coords: { x: 530, y: 130 },
    stepFree: true,
    status: "open",
    durationMins: 10,
    tags: ["Science", "Astronomy", "Brass", "Mughal"],
    transcript: {
      en: "Crafted by master metallurgists in Lahore, this engraved brass astrolabe solved complex spherical astronomy problems, determining prayer times, qibla direction, and star altitudes across multiple latitudes.",
      ur: "لاہور کے ماہر دھات سازوں کا تیار کردہ یہ پیتل کا اسطرلاب ستاروں کی بلندی، سمتِ قبلہ اور اوقاتِ نماز معلوم کرنے کے لیے استعمال ہوتا تھا۔"
    },
    audioDescription: "A circular golden-brass disk, 24 centimeters in diameter, topped with a triangular suspension throne. Delicate pierced star pointers overlay concentric engraved coordinate grids.",
    captions: "[00:00] East Wing Gallery of Science. [00:15] This 17th-century brass astrolabe served as a portable analog computer for astronomers.",
    citation: "South Asian History of Science Catalogue, Folio #AST-1659 (Simulated)."
  },
  {
    id: "EX-003",
    title: { en: "Illuminated Shahnameh Folio", ur: "مصور شاہنامہ کا قدیم ورق" },
    era: "15th Century CE",
    wing: "West Wing",
    floor: 2,
    coords: { x: 170, y: 290 },
    stepFree: true,
    status: "closed",
    closedReason: "Under low-light pigment conservation until next Tuesday.",
    durationMins: 7,
    tags: ["Calligraphy", "Manuscript", "Miniature", "Poetry"],
    transcript: {
      en: "Written in fine Nastaliq script on burnished Samarqand paper, this folio illustrates the legendary hero Rostam using lapis lazuli blue and real gold leaf pigments.",
      ur: "سمرقندی کاغذ پر نفیس نستعلیق خطاطی اور سونے کے ورق سے مزین یہ صفحہ رستم کی داستان بیان کرتا ہے۔"
    },
    audioDescription: "A vertical manuscript page divided into four columns of black calligraphy surrounding a vivid miniature painting of armored riders against a gold-leaf sky.",
    captions: "[00:00] Conservation Notice: Original folio is in climate vault. [00:14] Digital transcript and visual description remain active.",
    citation: "Royal Manuscript Conservation Trust, Item #MS-412 (Simulated)."
  },
  {
    id: "EX-004",
    title: { en: "Indus Valley Priest-King Steatite Bust", ur: "وادی سندھ کا پروہت بادشاہ مجسمہ" },
    era: "c. 2200 BCE",
    wing: "North Wing",
    floor: 1,
    coords: { x: 220, y: 165 },
    stepFree: true,
    status: "open",
    durationMins: 9,
    tags: ["Indus Valley", "Mohenjo-daro", "Steatite", "Bronze Age"],
    transcript: {
      en: "Excavated from Mohenjo-daro, this small carved soapstone figure wears a trefoil-patterned cloak once inlaid with red paste, reflecting the sophisticated civic artistry of the Indus Civilization.",
      ur: "موئن جو دڑو سے دریافت ہونے والا یہ صابن پتھر کا مجسمہ تہذیبِ سندھ کی اعلیٰ فنکاری کا ثبوت ہے۔"
    },
    audioDescription: "A 17.5-centimeter white steatite bust of a bearded figure with half-closed eyes, a headband with a circular ornament, and a robe draped over the left shoulder.",
    captions: "[00:00] Bronze Age Gallery. [00:10] Dated to roughly 2200 BCE from Mohenjo-daro.",
    citation: "Indus Heritage Archaeological Report, Vol. III, #MJD-1927 (Simulated)."
  },
  {
    id: "EX-005",
    title: { en: "Handwoven Multani Kashikari & Silk Tapestry", ur: "ملتانی کاشی کاری اور ریشمی پارچہ" },
    era: "18th Century CE",
    wing: "South Gallery",
    floor: 2,
    coords: { x: 575, y: 325 },
    stepFree: false,
    status: "open",
    durationMins: 8,
    tags: ["Textiles", "Multan", "Silk", "Craft"],
    transcript: {
      en: "Note: The South Gallery mezzanine requires three steps; an accessible digital kiosk is available at the Floor 2 lift lobby. This textile weaves cobalt and turquoise motifs inspired by Multan's shrine tilework.",
      ur: "یہ ریشمی پارچہ ملتان کی روایتی نیلی کاشی کاری کے نمونوں سے متاثر ہو کر تیار کیا گیا ہے۔"
    },
    audioDescription: "A two-meter-wide handwoven silk panel featuring geometric stars in deep cobalt blue, turquoise, and ivory.",
    captions: "[00:00] South Gallery Mezzanine. [00:12] Step-free visitors can experience the full high-resolution tactile replica at the Floor 2 lobby.",
    citation: "Regional Textile & Craft Guild Archive, #TXT-88 (Simulated)."
  }
];

/**
 * Generates 105 deterministic, realistic cultural heritage records (5 curated + 100 synthetic)
 */
function generateMuseumDataset() {
  const artifacts = [
    { en: "Terracotta Mother Goddess Figurine", ur: "مٹی کی قدیم دیوی کا مجسمہ", era: "2500 BCE", tag: "Indus Valley", mat: "terracotta clay" },
    { en: "Kufic Quranic Parchment Leaf", ur: "خطِ کوفی کا قرآنی ورق", era: "10th Century CE", tag: "Calligraphy", mat: "vellum parchment" },
    { en: "Mughal Jade Dagger Hilt", ur: "مغلیہ دور کا يشب خنجر دستہ", era: "17th Century CE", tag: "Mughal", mat: "carved nephrite jade" },
    { en: "Swat Valley Carved Cedar Doorway", ur: "وادی سوات کا منقش دیودار دروازہ", era: "19th Century CE", tag: "Woodwork", mat: "aged Himalayan cedar" },
    { en: "Indo-Greek Silver Tetradrachm Coin", ur: "ہند یونانی چاندی کا سکہ", era: "150 BCE", tag: "Numismatics", mat: "struck silver" },
    { en: "Multani Blue Glazed Ceramic Vase", ur: "ملتانی نیلی کاشی کا گلدان", era: "18th Century CE", tag: "Ceramics", mat: "glazed earthenware" },
    { en: "Pahari Ragamala Miniature Painting", ur: "پہاڑی راگ مالا مصوری", era: "18th Century CE", tag: "Miniature", mat: "mineral pigments on paper" },
    { en: "Taxila Surgical Bronze Instruments", ur: "ٹیکسلا کے کانسی کے جراحی آلات", era: "1st Century CE", tag: "Science", mat: "cast bronze" },
    { en: "Balochi Mirror-Work Bridal Tunic", ur: "بلوچی شیشہ کاری عروسی لباس", era: "19th Century CE", tag: "Textiles", mat: "hand-spun cotton and mica mirrors" },
    { en: "Bidriware Silver-Inlaid Water Ewer", ur: "بیدری چاندی جڑاؤ صراحی", era: "17th Century CE", tag: "Metalwork", mat: "zinc-copper alloy inlaid with silver" }
  ];

  const records = [...CURATED_EXHIBITS];

  for (let i = 6; i <= 105; i++) {
    const template = artifacts[(i - 6) % artifacts.length];
    const wingObj = MUSEUM_WINGS[(i - 1) % MUSEUM_WINGS.length];
    const isClosed = i % 17 === 0; // ~6% temporarily closed for conservation
    const idStr = `EX-${String(i).padStart(3, "0")}`;
    const seriesNum = Math.floor((i - 6) / artifacts.length) + 1;

    records.push({
      id: idStr,
      title: {
        en: `${template.en} (Archive Specimen #${seriesNum})`,
        ur: `${template.ur} (نمونہ نمبر ${seriesNum})`
      },
      era: template.era,
      wing: wingObj.name,
      floor: wingObj.floor,
      coords: {
        x: wingObj.x + ((i * 23) % 90) - 45,
        y: wingObj.y + ((i * 17) % 70) - 35
      },
      stepFree: wingObj.stepFree,
      status: isClosed ? "closed" : "open",
      closedReason: isClosed ? "Scheduled humidity & light-exposure conservation check." : "",
      durationMins: 5 + (i % 7),
      tags: [template.tag, wingObj.name, template.era.includes("BCE") ? "Ancient" : "Historic"],
      transcript: {
        en: `Catalogued in the ${wingObj.name} (Floor ${wingObj.floor}), this ${template.en.toLowerCase()} dates to ${template.era}. Crafted from ${template.mat}, it demonstrates regional trade connections and artisan techniques preserved across generations.`,
        ur: `${wingObj.name} (منزل ${wingObj.floor}) میں محفوظ یہ ${template.ur} ${template.era} سے تعلق رکھتا ہے اور خطے کی قدیم دستکاری کا عکاس ہے۔`
      },
      audioDescription: `Artifact ${idStr} displayed in a low-glare glass case in the ${wingObj.name}. Constructed from ${template.mat} with fine surface detailing visible under directional museum lighting.`,
      captions: `[00:00] ${wingObj.name}, Stop ${idStr}. [00:10] Dated to ${template.era}. [00:22] Full transcript and visual notes available on screen.`,
      citation: `Noor Heritage Synthetic Curatorial Registry, Accession #NHM-${2000 + i} (Simulated).`
    });
  }

  return records;
}
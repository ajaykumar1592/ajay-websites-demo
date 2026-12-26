/* Everything that changes from one customer to the next is in this file.
   Demo catalogue uses 100% original AI-generated studio photos and built-in 3D models. */
const SITE = {
  demo: true,                       // real customer: false (hides the yellow demo strip)
  name: "Namuna Furniture Works",
  whatsapp: "919671663531",         // real customer: with country code, digits only. Empty = WhatsApp asks whom to send to
  phone: "Your phone number",
  address: "Your factory address, city",
  hours: "Your working days and hours",
  hero: ["WD-501", "SF-203", "TB-335", "CH-105", "TB-301", "CH-101"]
};

const FINISHES = {
  teak:     { label: "Natural Teak",  hex: "#b9793f" },
  walnut:   { label: "Rich Walnut",   hex: "#623e2a" },
  oak:      { label: "Warm Oak",      hex: "#c99f6e" },
  maple:    { label: "Honey Maple",   hex: "#dcb98a" },
  cognac:   { label: "Cognac Leather",hex: "#9e532b" },
  emerald:  { label: "Bottle Green",  hex: "#275d4b" },
  ink:      { label: "Ink Blue",      hex: "#2b466b" },
  charcoal: { label: "Charcoal",      hex: "#32383b" },
  grey:     { label: "Slate Grey",    hex: "#7a8588" },
  cream:    { label: "Warm Cream",    hex: "#e7e1d5" },
  white:    { label: "Matte White",   hex: "#ededeb" }
};

/* w, d, h are in mm. "shape" picks the 2D drawing & 3D model.
   "photo" shows an original studio photograph in the card and "Studio Photo" tab. */
const PRODUCTS = [
  // Office & Executive Chairs
  { id: "CH-105", name: "Director high-back chair",    cat: "Office Chairs",  shape: "director_chair", photo: "photos/director-chair.jpg",  w: 680,  d: 680,  h: 1220, material: "Stitched leatherette, chrome caster base",     finishes: ["cognac","charcoal","walnut","cream"], moq: 5 },
  { id: "CH-112", name: "Ergonomic mesh office chair", cat: "Office Chairs",  shape: "office_chair",   photo: "photos/mesh-chair.jpg",      w: 630,  d: 610,  h: 1020, material: "Breathable mesh back, lumbar support",         finishes: ["charcoal","grey","ink"],              moq: 10 },
  { id: "CH-118", name: "Visitor conference chair",    cat: "Office Chairs",  shape: "chair",          photo: "photos/visitor-chair.jpg",   w: 540,  d: 540,  h: 860,  material: "Solid wood frame, cushioned seat",             finishes: ["walnut","teak","charcoal"],           moq: 12 },

  // Hotel, Restaurant & Cafe
  { id: "CH-101", name: "Hotel & restaurant chair",    cat: "Hotel & Dining", shape: "hotel_chair",    photo: "photos/hotel-chair.jpg",     w: 520,  d: 540,  h: 820,  material: "Curved teak frame, woven fabric seat",         finishes: ["emerald","cognac","ink","teak"],      moq: 20 },
  { id: "CH-140", name: "Cafe counter bar stool",      cat: "Hotel & Dining", shape: "stool",                                              w: 400,  d: 400,  h: 760,  material: "Powder-coated steel legs, wooden seat",        finishes: ["oak","walnut","teak"],                moq: 15 },
  { id: "TB-301", name: "Six-seater dining table",     cat: "Hotel & Dining", shape: "table",                                              w: 1800, d: 950,  h: 760,  material: "Solid hardwood top, tapered legs",             finishes: ["teak","walnut","oak"],                moq: 4 },

  // Sofas & Lounge
  { id: "SF-203", name: "Luxury three-seater sofa",    cat: "Sofas",          shape: "sofa3",          photo: "photos/luxury-sofa.jpg",     w: 2100, d: 880,  h: 840,  material: "Hardwood frame, velvet upholstery, teak legs", finishes: ["ink","emerald","charcoal","cream"],   moq: 3 },
  { id: "SF-201", name: "Lounge club armchair",        cat: "Sofas",          shape: "sofa1",          photo: "photos/lounge-armchair.jpg", w: 880,  d: 820,  h: 820,  material: "Kiln-dried wood frame, plush fabric seat",     finishes: ["emerald","ink","cognac","grey"],      moq: 5 },
  { id: "SF-210", name: "Tufted swivel recliner chair",cat: "Sofas",          shape: "recliner",       photo: "photos/recliner-real.jpg",   w: 820,  d: 920,  h: 1080, material: "Tufted leatherette, chrome swivel disc base",  finishes: ["charcoal","cognac","walnut","cream"], moq: 4 },

  // Executive & Office Tables
  { id: "TB-335", name: "Executive walnut desk",       cat: "Tables",         shape: "exec_desk",      photo: "photos/office-desk.jpg",     w: 1800, d: 800,  h: 750,  material: "Walnut veneer, fluted front, steel legs",      finishes: ["walnut","teak","oak"],                moq: 3 },
  { id: "TB-340", name: "8-seater conference table",   cat: "Tables",         shape: "conference",     photo: "photos/conference-table.jpg",w: 2400, d: 1100, h: 750,  material: "Engineered wood top, steel pedestal base",     finishes: ["walnut","oak","white"],               moq: 2 },
  { id: "TB-315", name: "Modern centre coffee table",  cat: "Tables",         shape: "lowtable",                                           w: 1100, d: 620,  h: 420,  material: "Laminated top, hardwood splayed legs",         finishes: ["walnut","oak","white"],               moq: 8 },
  { id: "TB-330", name: "Compact study desk",          cat: "Tables",         shape: "desk",                                               w: 1200, d: 600,  h: 750,  material: "Pre-laminated board, three lock drawers",      finishes: ["maple","walnut","white"],             moq: 10 },

  // Bedroom
  { id: "BD-401", name: "Queen platform bed",          cat: "Bedroom",        shape: "bed",            photo: "photos/queen-bed.jpg",       w: 1650, d: 2100, h: 1080, material: "Walnut frame, upholstered linen headboard",    finishes: ["walnut","teak","oak","cream"],        moq: 3 },
  { id: "BD-420", name: "Two-drawer bedside table",    cat: "Bedroom",        shape: "bedside",                                            w: 480,  d: 420,  h: 520,  material: "Solid wood legs, soft-close drawers",          finishes: ["walnut","teak","white"],              moq: 10 },

  // Storage
  { id: "WD-501", name: "Fluted three-door wardrobe",  cat: "Storage",        shape: "wardrobe",       photo: "photos/modern-wardrobe.jpg", w: 1400, d: 600,  h: 2120, material: "Fluted teak doors, matte black handles",       finishes: ["teak","walnut","oak","white"],        moq: 3 },
  { id: "WD-520", name: "Open display bookshelf",      cat: "Storage",        shape: "shelf",          photo: "photos/credenza-shelf.jpg",  w: 920,  d: 320,  h: 1820, material: "Laminated board, five display shelves",        finishes: ["oak","walnut","white"],               moq: 5 },
  { id: "WD-540", name: "Low media TV credenza",       cat: "Storage",        shape: "tvunit",                                             w: 1700, d: 420,  h: 490,  material: "Walnut veneer, twin storage doors",            finishes: ["walnut","teak","charcoal"],           moq: 5 }
];

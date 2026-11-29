import type {
  CategoryFilter,
  HeroSlide,
  Product,
} from "@/types/product";

export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  { id: "all", label: "All Products (23)" },
  { id: "peb", label: "PEB & Structures" },
  { id: "roofing", label: "Roofing & Cladding" },
  { id: "insulation", label: "All Types Insulation" },
  { id: "pipes", label: "Pipes, Coils & Solar" },
];

export const PRODUCTS: readonly Product[] = [
  {
    id: "roof-sheets",
    name: "Roof Sheets",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 14246 / IS 15965",
    image: "/images/products/roof-sheets.jpg",
    summary:
      "Trapezoidal colour-coated PPGI & PPGL profile sheets with high corrosion and wind uplift resistance.",
    specs: [
      [
        "Base Metal Thickness",
        "0.40 mm to 0.80 mm TCT (550 MPa High Tensile)",
      ],
      ["Metallic Coating", "AZ150 (150 GSM Al-Zn) / Z120–Z275 Galvanised"],
      [
        "Effective Cover Width",
        "1000 mm / 1015 mm (Custom cut lengths up to 12 m)",
      ],
      [
        "Standard Colours",
        "Royal Blue, Brick Red, Caulfield Green, Off-White, Slate Grey",
      ],
    ],
    applications:
      "Industrial Shed Roofing, Wall Cladding, Canopy Structures, Residential & Institutional Roofs.",
  },
  {
    id: "sheds",
    name: "Industrial Shed",
    category: "peb",
    categoryLabel: "PEB & Structures",
    isCode: "IS 800 / IS 875",
    image: "/images/products/industrial-shed.jpg",
    summary:
      "Turnkey structural steel industrial sheds with ridge ventilation, skylights, and crane beam provisions.",
    specs: [
      ["Structure Type", "Portal Frame / Tubular Truss / Hybrid PEB"],
      ["Eave Height", "6 Meters to 18 Meters (with EOT Crane Brackets)"],
      [
        "Ventilation & Light",
        "Turbo Air Ventilators, Louvers & Polycarbonate Skylights",
      ],
      ["Anchor Bolts", "IS 5624 High-Strength Foundation Bolts"],
    ],
    applications:
      "MSME Workshops, Agro-Processing Units, Godowns, Automobile Service Bays.",
  },
  {
    id: "deck-sheets",
    name: "Deck Sheets",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 277 / ASTM A653",
    image: "/images/products/deck-sheets.jpg",
    summary:
      "Embossed galvanised composite steel floor decking sheets for high-load mezzanine and multi-storey slabs.",
    specs: [
      ["Thickness Range", "0.80 mm, 1.00 mm, 1.20 mm"],
      ["Rib Depth & Pitch", "51 mm / 75 mm Rib Depth with Shear Embossments"],
      [
        "Yield Strength",
        "240 MPa to 350 MPa Galvanised Steel (Z120–Z275)",
      ],
      ["Cover Width", "900 mm / 960 mm Effective Coverage"],
    ],
    applications:
      "Mezzanine Floors, Multi-Level Warehouses, Commercial Buildings, Bridge Decking.",
  },
  {
    id: "shutter",
    name: "Shutter Profiles",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 277 / IS 6248",
    image: "/images/products/shutter-profiles.jpg",
    summary:
      "Precision roll-formed galvanised and colour-coated rolling shutter laths, guide channels, and bottom locks.",
    specs: [
      ["Strip Thickness", "0.70 mm to 1.25 mm Cold-Rolled Galvanised"],
      ["Profile Pitch", "75 mm / 80 mm / 100 mm Interlocking Lath"],
      [
        "Components",
        "Shutter Slats, Guide Channels, Bracket Plates & Spring Boxes",
      ],
      [
        "Operation Compatibility",
        "Manual Push-Pull, Gear Operated & Motorised Shutters",
      ],
    ],
    applications:
      "Industrial Warehouse Gates, Commercial Showrooms, Loading Bays, Garages.",
  },
  {
    id: "solar",
    name: "Solar Mount Structures",
    category: "pipes",
    categoryLabel: "Pipes, Coils & Solar",
    isCode: "IS 4759 / IS 875",
    image: "/images/products/solar-mount-structures.jpg",
    summary:
      "Hot-dip galvanised & PosMAC module mounting structures for ground-mounted and rooftop solar plants.",
    specs: [
      [
        "Section Profiles",
        "Cold-Formed Lipped C, Z, Hat & Sigma Sections",
      ],
      ["Coating Standard", "Min. 80–100 Microns HDG (IS 4759) / ZM275"],
      ["Tilt Angle", "Fixed Tilt (5° to 30°) or Seasonal Tilt"],
      ["Wind Speed Rating", "Designed up to 180 km/hr Wind Zone"],
    ],
    applications:
      "Utility Solar Parks, Industrial PEB Rooftop Solar, Solar Carports.",
  },
  {
    id: "fasteners",
    name: "Fasteners And Clamps",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "AS 3566 / IS 1367",
    image: "/images/products/fasteners.jpg",
    summary:
      "Self-drilling roofing screws (SDS), EPDM washers, standing-seam clips, and high-tensile structural bolts.",
    specs: [
      [
        "Roofing Screws",
        "Hex Head SDS #12 / #14 (25 mm to 150 mm) with EPDM Washer",
      ],
      [
        "Corrosion Rating",
        "Class 3 & Class 4 Ruspert / Zinc-Tin Salt Spray Tested",
      ],
      [
        "Structural Bolts",
        "Grade 8.8 & 10.9 High-Strength Friction Grip (HSFG) Bolts",
      ],
      [
        "Roof Accessories",
        "Ridge Caps, Corner Flashings, Gutters & Seam Clamps",
      ],
    ],
    applications:
      "Roof & Wall Sheet Fixing, PEB Primary Splice Connections, Solar Clamp Mounting.",
  },
  {
    id: "thermal-insulation",
    name: "Thermal Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 8183 / ASTM C553",
    image: "/images/products/thermal-insulation.jpg",
    summary:
      "Rockwool, glasswool, PUF/PIR panels, and radiant XLPE/foil under-deck thermal insulation for PEB roofs and cold storages.",
    specs: [
      [
        "Insulation Media",
        "Rockwool / Glasswool Blankets, XLPE Foam, Bubble Foil & PUF Panels",
      ],
      ["Density & Thickness", "24–120 kg/m³ | Thickness: 12 mm to 150 mm"],
      [
        "Thermal Conductivity",
        "Low k-Value (0.022 – 0.038 W/m·K) with Aluminium Foil Facing",
      ],
      [
        "Fire & Moisture Rating",
        "Class A1 Non-Combustible (Mineral Wool) & Vapour Barrier",
      ],
    ],
    applications:
      "PEB Warehouse Under-Deck Roofing, Cold Storages, Cleanrooms, Industrial Ducting & HVAC.",
  },
  {
    id: "sound-insulation",
    name: "Acoustic Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 8225 / ISO 354",
    image: "/images/products/acoustic-insulation.jpg",
    summary:
      "High-NRC acoustic mineral wool slabs, perforated acoustic baffles, and noise-barrier wall liners for industrial plants.",
    specs: [
      [
        "Acoustic Performance",
        "NRC 0.85 – 1.00 | High Transmission Loss (STC 40–55 dB)",
      ],
      [
        "Core Materials",
        "High-Density Resin-Bonded Rockwool Slabs & Acoustic Foam",
      ],
      [
        "Facing & Protection",
        "Black Fibreglass Tissue (FGT), Perforated GI / Aluminium Liner",
      ],
      ["Density Options", "48 kg/m³, 64 kg/m³, 96 kg/m³ & 120 kg/m³"],
    ],
    applications:
      "DG Set Enclosures, Factory Acoustic Wall Lining, Compressor Rooms, Auditoriums & Studios.",
  },
  {
    id: "cold-insulation",
    name: "Cold Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 4671 / ASTM C591",
    image: "/images/products/cold-insulation.jpg",
    summary:
      "Closed-cell PUF, PIR, XPS, and elastomeric nitrile rubber insulation for cold storages, chillers, and sub-zero pipelines.",
    specs: [
      [
        "Insulation Media",
        "PUF / PIR Panels, Extruded Polystyrene (XPS) & Nitrile Rubber",
      ],
      [
        "Operating Temperature",
        "-40°C to +105°C Sub-Zero & Chilled Water Service",
      ],
      [
        "Thermal Conductivity",
        "0.020 – 0.028 W/m·K with Closed-Cell Vapour Barrier",
      ],
      [
        "Moisture & Vapour Lock",
        "Zero Water Absorption (<1%) & Anti-Condensation Seal",
      ],
    ],
    applications:
      "Cold Storages, Chiller Pipelines, Dairy & Pharma Plants, Reefer Warehouses & HVAC.",
  },
  {
    id: "roofing-cladding",
    name: "Roofing / Cladding",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 14246 / IS 15965",
    image: "/images/products/roofing-cladding.jpg",
    summary:
      "Architectural wall cladding, side fascia, and trapezoidal/ribbed roofing profiles for industrial and commercial sheds.",
    specs: [
      [
        "Profile Options",
        "Trapezoidal Rib, Standing Seam & Sinusoidal Cladding",
      ],
      [
        "Thickness Range",
        "0.40 mm to 0.80 mm TCT (PPGI / PPGL 550 MPa)",
      ],
      [
        "Protective Coating",
        "AZ150 Al-Zn / Z120–Z275 with RMP, SMP or PVDF Finish",
      ],
      [
        "Effective Coverage",
        "1000 mm / 1015 mm Width | Custom Lengths up to 12 m",
      ],
    ],
    applications:
      "Industrial Wall Cladding, Factory Roofs, Warehouse Facades, Canopy Extensions.",
  },
  {
    id: "polycarbonate-sheets",
    name: "Polycarbonate Sheets",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 14443 / ASTM D3935",
    image: "/images/products/polycarbonate-sheets.jpg",
    summary:
      "UV-stabilized embossed, corrugated, multiwall, and solid polycarbonate skylight sheets for natural industrial daylighting.",
    specs: [
      [
        "Sheet Profiles",
        "Profile-Matched Corrugated, Embossed, Solid & Multiwall",
      ],
      [
        "Thickness Range",
        "1.2 mm to 3.0 mm (Corrugated/Embossed) | 4–16 mm Multiwall",
      ],
      [
        "UV & Impact Rating",
        "Co-Extruded 50-Micron UV Layer | 250x Glass Impact Resistance",
      ],
      [
        "Light Transmission",
        "Up to 88% (Clear), Opal White, Lake Blue & Bronze",
      ],
    ],
    applications:
      "PEB Skylight Strips, North-Light Glazing, Walkways, Carports & Greenhouses.",
  },
  {
    id: "metal-sheets",
    name: "Metal Sheets",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "IS 277 / IS 513 / IS 15961",
    image: "/images/products/metal-sheets.jpg",
    summary:
      "Prime HR, CR, GI, GP, and bare Galvalume metal sheets in custom cut-to-length sizes and gauges.",
    specs: [
      [
        "Material Grades",
        "Bare Galvalume (AZ150), Galvanised (GI), CRCA & HR Sheets",
      ],
      ["Thickness Range", "0.35 mm to 6.00 mm"],
      [
        "Standard Widths",
        "1000 mm, 1220 mm, 1250 mm & 1500 mm (Custom Slitting)",
      ],
      [
        "Surface Finish",
        "Regular Spangle, Zero Spangle, Skin-Passed & Oiled",
      ],
    ],
    applications:
      "HVAC Ducting, Electrical Enclosures, Industrial Fabrication, Silos & Cladding.",
  },
  {
    id: "puf-panels",
    name: "PUF Panels",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 12436 / ASTM C591",
    image: "/images/products/puf-panels.jpg",
    summary:
      "Pre-painted insulated sandwich roof and wall PUF/PIR panels with cam-lock or tongue-and-groove joints.",
    specs: [
      [
        "Core Density",
        "40 ± 2 kg/m³ Rigid CFC-Free Polyurethane Foam (PUF / PIR)",
      ],
      [
        "Panel Thickness",
        "30 mm, 40 mm, 50 mm, 60 mm, 80 mm, 100 mm & 150 mm",
      ],
      [
        "Facing Skins",
        "0.40–0.60 mm PPGI / PPGL / SS 304 (Cam-Lock / T&G Joint)",
      ],
      [
        "Thermal Conductivity",
        "0.022 W/m·K at 10°C Mean Temperature",
      ],
    ],
    applications:
      "Cold Storages, Cleanrooms, Pharma Facilities, Insulated PEB Roofs & Site Cabins.",
  },
  {
    id: "purlins-pipes",
    name: "Purlins / Pipes",
    category: "pipes",
    categoryLabel: "Pipes, Coils & Solar",
    isCode: "IS 811 / IS 1161 / IS 4923",
    image: "/images/products/purlins-pipes.jpg",
    summary:
      "Cold-formed galvanised Z & C purlins along with ERW round, square, and rectangular structural pipes.",
    specs: [
      [
        "Purlin Sections",
        "Galvanised Z & C Lipped Purlins (100 mm to 300 mm Depth)",
      ],
      [
        "Hollow Pipe Range",
        "SHS / RHS (20x20 to 250x250 mm) & NB Round Pipes",
      ],
      [
        "Material Grade",
        "275–345 MPa High-Tensile GI / YST 210, 240 & 310",
      ],
      [
        "Pre-Punching & Finish",
        "CNC Pre-Punched Bolt Holes | Z120–Z275 / Primer",
      ],
    ],
    applications:
      "Roof & Side-Wall Purlins, PEB Secondary Framing, Trusses, Columns & Sheds.",
  },
  {
    id: "turbo-vents",
    name: "Turbo Vents",
    category: "peb",
    categoryLabel: "PEB & Structures",
    isCode: "IS 277 / SS 304 / Al",
    image: "/images/products/turbo-vents.jpg",
    summary:
      "Zero-electricity wind-driven rotary roof turbo ventilators for continuous factory heat and fume extraction.",
    specs: [
      [
        "Throat Diameters",
        "21 Inch (530 mm) & 24 Inch (600 mm) Standard Industrial",
      ],
      [
        "Vane & Bearing",
        "24–36 Aerodynamic Aluminium/SS Blades | Sealed SKF/NSK Bearings",
      ],
      [
        "Base Flashing",
        "FRP / PPGI Profile-Matched Leak-Proof Roof Base",
      ],
      [
        "Air Exhaust Rate",
        "Up to 1,800–2,400 CFM (Zero Power Consumption)",
      ],
    ],
    applications:
      "Manufacturing Sheds, Warehouses, Foundries, Textile Mills & Agro Godowns.",
  },
  {
    id: "screw-fasteners",
    name: "Screw Fasteners",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "AS 3566 / IS 1367",
    image: "/images/products/screw-fasteners.jpg",
    summary:
      "Hex-head self-drilling screws (SDS), stitch screws, and structural fasteners with EPDM bonded sealing washers.",
    specs: [
      [
        "Screw Sizes",
        "#12 x 25 mm to #14 x 150 mm (Hex, Pan & Truss Head SDS)",
      ],
      [
        "Point & Thread",
        "Hardened Drill Point (#3 / #5 Point) for Purlins up to 12 mm",
      ],
      [
        "Anti-Corrosion Finish",
        "Class 3 & Class 4 Ruspert / Zinc-Tin (1000+ Hr Salt Spray)",
      ],
      [
        "Washer Spec",
        "UV-Stabilized EPDM Bonded Galvanised / SS Washer",
      ],
    ],
    applications:
      "Metal Roof & Wall Sheet Fixing, PUF Panel Fastening, Ridge & Flashing Assembly.",
  },
  {
    id: "wire-welded-mesh",
    name: "Wire / Welded Mesh",
    category: "peb",
    categoryLabel: "PEB & Structures",
    isCode: "IS 1566 / IS 4948",
    image: "/images/products/wire-welded-mesh.webp",
    summary:
      "GI and MS welded wire mesh rolls and panels for under-deck insulation support, fencing, and safety partitions.",
    specs: [
      ["Wire Diameter", "1.2 mm to 4.0 mm (18G to 8G GI / MS Wire)"],
      [
        "Aperture / Mesh Size",
        "25x25 mm, 50x50 mm, 50x75 mm & 75x75 mm",
      ],
      [
        "Roll & Panel Format",
        "1.2 m x 30 m Rolls & Custom Welded Rigid Sheets",
      ],
      [
        "Surface Finish",
        "Hot-Dip Galvanised, Electro-Galvanised & PVC Coated",
      ],
    ],
    applications:
      "Under-Deck Roof Insulation Support, Machine Guarding, Fencing & Cage Partitions.",
  },
  {
    id: "glass-wool-insulation",
    name: "Glass Wool Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 8183 / ASTM C553",
    image: "/images/products/glass-wool-insulation.jpg",
    summary:
      "Resin-bonded lightweight fibreglass wool rolls and boards with FSK aluminium foil facing for PEB under-deck roofing.",
    specs: [
      ["Density Options", "16 kg/m³, 24 kg/m³, 32 kg/m³ & 48 kg/m³"],
      [
        "Roll Thickness",
        "25 mm, 50 mm, 75 mm & 100 mm (Width: 1.2 m)",
      ],
      [
        "Facing Options",
        "Reinforced Aluminium Foil (FSK), WMPVR & Unfaced",
      ],
      [
        "Fire & Thermal",
        "Non-Combustible (Class 0 / Euroclass A1) | k = 0.033 W/m·K",
      ],
    ],
    applications:
      "PEB Under-Deck Roof Insulation, HVAC Duct Wrap, Acoustic Wall Cavities.",
  },
  {
    id: "rock-wool-insulation",
    name: "Rock Wool Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 8183 / IS 9842",
    image: "/images/products/rock-wool-insulation.jpg",
    summary:
      "High-density basalt mineral rockwool slabs, wired mattresses, and pipe sections for fire, thermal, and acoustic control.",
    specs: [
      [
        "Density Range",
        "48 kg/m³, 64 kg/m³, 96 kg/m³, 120 kg/m³ & 144 kg/m³",
      ],
      [
        "Thickness & Form",
        "25 mm to 100 mm Slabs, LRB Wired Mattresses & Pipe Sections",
      ],
      [
        "Service Temperature",
        "Up to 750°C Continuous Industrial Fire Resistance",
      ],
      [
        "NRC & Conductivity",
        "NRC up to 0.95 | Low k-Value (0.035 W/m·K)",
      ],
    ],
    applications:
      "Fire-Rated Partitions, Industrial Boilers & Pipes, DG Rooms & PEB Roofing.",
  },
  {
    id: "bubble-insulation",
    name: "Bubble Insulation",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "ASTM C1224 / Reflective",
    image: "/images/products/bubble-insulation.webp",
    summary:
      "Single and double-layer air-bubble polyethylene radiant heat barrier laminated with pure aluminium foil on both sides.",
    specs: [
      [
        "Structure Types",
        "Single Bubble (4 mm) & Double Bubble (8 mm) Foil-Foil",
      ],
      [
        "Heat Reflectivity",
        "Up to 97% Radiant Heat Reflection (Low Emissivity 0.03)",
      ],
      [
        "Roll Dimensions",
        "1.2 m x 40 m / 1.25 m x 40 m (Custom Roll Lengths)",
      ],
      [
        "Properties",
        "Lightweight, Tear-Resistant, Dust-Free & Moisture Proof",
      ],
    ],
    applications:
      "Under-Roof Sheet Thermal Barrier, Godowns, Poultry Sheds & Commercial Roofs.",
  },
  {
    id: "polyurethane-foam",
    name: "Polyurethane Foam",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "IS 12436 / ASTM D1622",
    image: "/images/products/polyurethane-foam.jpg",
    summary:
      "High-insulation rigid polyurethane (PUF) slabs, pipe sections, and spray-grade foam systems for thermal sealing.",
    specs: [
      [
        "Foam Density",
        "36 kg/m³ to 45 kg/m³ Closed-Cell Rigid Structure",
      ],
      [
        "Available Forms",
        "Moulded Slabs, Pre-Formed Pipe Shells & Spray Foam",
      ],
      [
        "Thermal Conductivity",
        "0.020 – 0.024 W/m·K (Superior R-Value per mm)",
      ],
      [
        "Temperature Range",
        "-180°C to +110°C with Vapour-Tight Skin",
      ],
    ],
    applications:
      "Cold Storage Floors, Chilled Pipelines, Roof Gap Sealing & Refrigerated Vans.",
  },
  {
    id: "xlpe",
    name: "XLPE",
    category: "insulation",
    categoryLabel: "All Types Insulation",
    isCode: "ASTM C1427 / Fire Retardant",
    image: "/images/products/xlpe.jpg",
    summary:
      "Cross-linked closed-cell polyethylene foam insulation rolls with aluminium foil facing and self-adhesive backing.",
    specs: [
      [
        "Thickness Range",
        "6 mm, 9 mm, 13 mm, 19 mm, 25 mm & 50 mm",
      ],
      [
        "Facing & Backing",
        "Pure Aluminium Foil / Met-PET + Optional Self-Adhesive Tape",
      ],
      [
        "Cell Structure",
        "100% Closed-Cell Cross-Linked Polyethylene (Zero Fibre Shedding)",
      ],
      [
        "Fire & Moisture",
        "Class 'O' Fire Retardant | Negligible Water Vapour Permeability",
      ],
    ],
    applications:
      "Under-Deck Shed Roofing, HVAC Ducting, Chiller Pipes & Acoustic Underlay.",
  },
  {
    id: "foam-fillers",
    name: "Foam Fillers",
    category: "roofing",
    categoryLabel: "Roofing & Cladding",
    isCode: "Weatherproof EPDM / PE",
    image: "/images/products/foam-fillers.jpg",
    summary:
      "Profile-matched cross-linked polyethylene and EPDM ridge/eave foam closure strips for leak-proof roof sealing.",
    specs: [
      [
        "Profile Matching",
        "1000 / 1015 mm Trapezoidal Rib Top & Bottom Closure Strips",
      ],
      [
        "Material Spec",
        "Closed-Cell UV-Resistant Cross-Linked PE / EPDM Foam",
      ],
      [
        "Strip Length",
        "1000 mm Interlocking Strips (Pre-Cut to Rib Pitch)",
      ],
      [
        "Sealing Benefit",
        "Blocks Rainwater Ingress, Dust, Birds, Insects & Wind Uplift",
      ],
    ],
    applications:
      "Roof Ridge Caps, Eave Gutters, Apron Flashings & Skylight Laps.",
  },
];

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "peb-erection",
    eyebrow: "Welcome To Rooftron Infra",
    headline: "Where Steel Meets Smart Engineering",
    subtitle:
      "Reliable Industrial Sheds, Roofing Systems & Structural Steel Solutions. Built to Perform.",
    image: "/images/hero/slide-1-peb-erection.jpg",
    imageAlt:
      "Crane hoisting structural steel I-beam onto a Pre-Engineered Steel Building frame at sunset",
    productId: "sheds",
    featuredLabel: "Industrial Shed",
  },
  {
    id: "infra-construction",
    eyebrow: "Welcome To Rooftron Infra",
    headline: "Precision-Built Steel for Modern Construction",
    subtitle:
      "Optimized for strength, speed, and long-term value across industrial plants, factories, and logistics parks.",
    image: "/images/hero/slide-2-infra-construction.jpg",
    imageAlt:
      "Heavy civil and structural steel construction site at sunset with tower crane and steel columns",
    productId: "thermal-insulation",
    featuredLabel: "Thermal Insulation",
  },
  {
    id: "peb-engineers",
    eyebrow: "Welcome To Rooftron Infra",
    headline: "Strengthening Foundations with Every Beam",
    subtitle:
      "High-tensile AZ150 colour-coated roof cladding paired with composite floor deck sheets and thermal insulation.",
    image: "/images/hero/slide-3-peb-engineers.jpg",
    imageAlt:
      "Structural engineers reviewing blueprints in front of a multi-bay PEB steel portal frame",
    productId: "roof-sheets",
    featuredLabel: "Roof & Deck Sheets",
  },
  {
    id: "steel-welding",
    eyebrow: "Welcome To Rooftron Infra",
    headline: "Powering Progress Through Precision-Made Steel",
    subtitle:
      "Rooftron Infra supplies composite deck sheets, rolling shutter profiles, and thermal, acoustic, and cold insulation.",
    image: "/images/hero/slide-4-steel-welding.jpg",
    imageAlt:
      "Industrial steel fabricator welding a heavy structural I-beam with bright sparks",
    productId: "deck-sheets",
    featuredLabel: "Deck Sheets",
  },
  {
    id: "erw-pipes",
    eyebrow: "Welcome To Rooftron Infra",
    headline: "Engineered for Endurance, Manufactured for Trust",
    subtitle:
      "Solar mount structures, high-tensile fasteners, and complete industrial roofing & insulation packages.",
    image: "/images/hero/slide-5-erw-pipes.jpg",
    imageAlt:
      "Stacked bundles of gleaming circular ERW and galvanised steel pipes inside a steel warehouse",
    productId: "solar",
    featuredLabel: "Solar Mount Structures",
  },
];

export const CORE_PRODUCT_IDS: readonly string[] = [
  "roofing-cladding",
  "polycarbonate-sheets",
  "metal-sheets",
  "puf-panels",
  "purlins-pipes",
  "turbo-vents",
  "screw-fasteners",
  "wire-welded-mesh",
  "glass-wool-insulation",
  "rock-wool-insulation",
  "bubble-insulation",
  "polyurethane-foam",
  "xlpe",
  "foam-fillers",
];

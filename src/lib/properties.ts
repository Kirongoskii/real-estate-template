export type ResidenceTierId =
  | "Garden Townhouses"
  | "Mid-Rise 2BR Suites"
  | "Sky 3BR Residences"
  | "Duplex Penthouse";

export interface ResidenceTier {
  id: ResidenceTierId;
  code: string;
  floors: string;
  areaSqm: string;
  priceKsh: number;
  priceUsd: number;
  availableUnits: number;
  totalUnits: number;
  yieldEstimate: string;
  summary: string;
  highlights: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface PropertyListing {
  id: string;
  code: string;
  name: string;
  location: "Karen" | "Westlands" | "Kilimani" | "Lavington";
  address: string;
  tier: ResidenceTierId;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  priceKsh: number;
  priceUsd: number;
  status: "Available" | "Off-Plan" | "Last 2 Units";
  paymentBadge: string;
  yieldPct: string;
  completion: string;
  image: string;
  architectNote: string;
  features: string[];
  floorPlanRooms: { label: string; size: string }[];
}

export const RESIDENCE_TIERS: ResidenceTier[] = [
  {
    id: "Garden Townhouses",
    code: "TIER 01",
    floors: "Ground & Garden Level",
    areaSqm: "385 – 460 sq m",
    priceKsh: 68000000,
    priceUsd: 525000,
    availableUnits: 3,
    totalUnits: 8,
    yieldEstimate: "6.8% Net p.a.",
    summary:
      "Private indigenous acacia courtyards, cantilevered travertine terraces, and heated dark-stone lap pools crafted for multi-generational Nairobi living.",
    highlights: [
      "Private 12m stone lap pool & sunken fire court",
      "Dual kitchens (show kitchen + heavy prep kitchen)",
      "Self-contained 2-room DSQ & 4 covered EV bays",
    ],
    cameraPos: [13.5, 6.2, 13.8],
    cameraTarget: [0, 2.8, 0],
  },
  {
    id: "Mid-Rise 2BR Suites",
    code: "TIER 02",
    floors: "Levels 03 – 08",
    areaSqm: "148 – 176 sq m",
    priceKsh: 24500000,
    priceUsd: 189000,
    availableUnits: 9,
    totalUnits: 24,
    yieldEstimate: "8.9% Net p.a.",
    summary:
      "High-yield executive apartments with 3.2m ceilings, oak louver brise-soleil shading, and panoramic views over Riverside and Westlands greenery.",
    highlights: [
      "Full-height black steel thermal acoustic glazing",
      "0% developer payment plan across 24 months",
      "High corporate expatriate & diplomatic rental demand",
    ],
    cameraPos: [14.2, 8.2, 14.2],
    cameraTarget: [0, 4.6, 0],
  },
  {
    id: "Sky 3BR Residences",
    code: "TIER 03",
    floors: "Levels 09 – 14",
    areaSqm: "245 – 288 sq m",
    priceKsh: 42000000,
    priceUsd: 324000,
    availableUnits: 5,
    totalUnits: 14,
    yieldEstimate: "8.2% Net p.a.",
    summary:
      "Corner dual-aspect sky residences featuring wrap-around limestone loggias, private lift lobbies, and unobstructed sunset vistas toward the Ngong Hills.",
    highlights: [
      "Private biometric lift opening directly into foyer",
      "Honed travertine living expanses & European oak bedrooms",
      "Dedicated wine & utility pantry plus en-suite DSQ",
    ],
    cameraPos: [14.6, 9.8, 14.6],
    cameraTarget: [0, 5.4, 0],
  },
  {
    id: "Duplex Penthouse",
    code: "TIER 04",
    floors: "Levels 15 – 16 (Crown)",
    areaSqm: "510 – 590 sq m",
    priceKsh: 88500000,
    priceUsd: 682000,
    availableUnits: 2,
    totalUnits: 2,
    yieldEstimate: "7.5% Net p.a.",
    summary:
      "Double-height architectural sanctuaries crowning Kibo Tower, complete with private rooftop plunge pools, sculptural bronze staircases, and 270-degree skyline views.",
    highlights: [
      "6.4m double-volume living gallery with travertine fireplace",
      "Private landscaped sky terrace & heated plunge pool",
      "3 private EV bays, concierge valet & direct heli-transfer pad access",
    ],
    cameraPos: [13.6, 12.4, 13.6],
    cameraTarget: [0, 7.2, 0],
  },
];

export const PROPERTY_LISTINGS: PropertyListing[] = [
  {
    id: "kibo-crown-duplex",
    code: "KBO-01",
    name: "The Kibo Crown Duplex",
    location: "Westlands",
    address: "Riverside Drive, Westlands, Nairobi",
    tier: "Duplex Penthouse",
    bedrooms: 4,
    bathrooms: 5,
    areaSqm: 540,
    priceKsh: 88500000,
    priceUsd: 682000,
    status: "Last 2 Units",
    paymentBadge: "20% Deposit · 24-Mo 0%",
    yieldPct: "7.6%",
    completion: "Q4 2026 Ready",
    image: "/images/penthouse-interior.webp",
    architectNote:
      "Double-volume honed travertine gallery framed in black steel glazing, opening directly to a private heated rooftop plunge pool.",
    features: [
      "Private rooftop plunge pool & timber deck",
      "Biometric direct-to-foyer elevator",
      "Italian Poliform-spec kitchen & scullery",
      "3 dedicated EV charging bays",
    ],
    floorPlanRooms: [
      { label: "Double-Height Living Gallery", size: "112 sq m" },
      { label: "Primary Suite + Dressing Vault", size: "78 sq m" },
      { label: "Sky Terrace & Plunge Pool", size: "135 sq m" },
      { label: "3 En-Suite Guest Suites", size: "145 sq m" },
      { label: "Show Kitchen, Scullery & DSQ", size: "70 sq m" },
    ],
  },
  {
    id: "karen-mbagathi-villa",
    code: "KBO-02",
    name: "Mbagathi Ridge 4BR Villa",
    location: "Karen",
    address: "Mbagathi Ridge, Karen, Nairobi",
    tier: "Garden Townhouses",
    bedrooms: 4,
    bathrooms: 5,
    areaSqm: 445,
    priceKsh: 68000000,
    priceUsd: 525000,
    status: "Available",
    paymentBadge: "Mortgage & Milestone Ready",
    yieldPct: "6.8%",
    completion: "Ready for Occupation",
    image: "/images/karen-villa.webp",
    architectNote:
      "Cantilevered board-formed concrete and warm limestone pavilion set on half an acre of mature Kenyan flat-top acacias.",
    features: [
      "12m dark-stone lap pool & sunken fire pit",
      "0.5-acre landscaped private title compound",
      "Full solar hybrid + borehole filtration",
      "2-room self-contained staff quarters",
    ],
    floorPlanRooms: [
      { label: "Great Room & Veranda Terrace", size: "120 sq m" },
      { label: "Primary Garden Wing", size: "74 sq m" },
      { label: "3 Upper En-Suite Bedrooms", size: "138 sq m" },
      { label: "Study, Wine Room & Kitchen", size: "68 sq m" },
      { label: "Pool Pavilion & DSQ", size: "45 sq m" },
    ],
  },
  {
    id: "riverside-canopy-3br",
    code: "KBO-03",
    name: "Riverside Canopy 3BR Sky Suite",
    location: "Westlands",
    address: "Riverside Drive, Westlands, Nairobi",
    tier: "Sky 3BR Residences",
    bedrooms: 3,
    bathrooms: 4,
    areaSqm: 268,
    priceKsh: 42000000,
    priceUsd: 324000,
    status: "Off-Plan",
    paymentBadge: "0% 24-Month Off-Plan",
    yieldPct: "8.4%",
    completion: "Q2 2027",
    image: "/images/hero-residence.webp",
    architectNote:
      "Corner dual-aspect sky residence overlooking the Nairobi River greenbelt with deep shaded loggias and oak ceiling slats.",
    features: [
      "Wrap-around 38 sq m sunset loggia",
      "All-ensuite bedrooms + guest powder room",
      "Smart KNX lighting & climate control",
      "Full rooftop club & infinity pool access",
    ],
    floorPlanRooms: [
      { label: "Corner Living & Dining Salon", size: "82 sq m" },
      { label: "Primary Suite & Travertine Bath", size: "52 sq m" },
      { label: "2 En-Suite Bedrooms", size: "64 sq m" },
      { label: "Chef's Kitchen, Utility & DSQ", size: "32 sq m" },
      { label: "Wrap-Around Sunset Loggia", size: "38 sq m" },
    ],
  },
  {
    id: "westlands-limestone-2br",
    code: "KBO-04",
    name: "Westlands Limestone 2BR Suite",
    location: "Westlands",
    address: "General Mathenge Link, Westlands",
    tier: "Mid-Rise 2BR Suites",
    bedrooms: 2,
    bathrooms: 3,
    areaSqm: 162,
    priceKsh: 24500000,
    priceUsd: 189000,
    status: "Off-Plan",
    paymentBadge: "0% 24-Month Off-Plan",
    yieldPct: "9.1%",
    completion: "Q1 2027",
    image: "/images/courtyard-amenities.webp",
    architectNote:
      "Engineered for Nairobi's highest executive rental yield, combining quiet monolithic limestone facades with walk-to-diplomatic-corridor convenience.",
    features: [
      "Projected KSh 210K–245K/mo furnished rent",
      "Full backup generator & borehole water",
      "Residents' co-working library & wellness spa",
      "Acoustic double glazing throughout",
    ],
    floorPlanRooms: [
      { label: "Open-Plan Living & Balcony", size: "58 sq m" },
      { label: "Primary Suite", size: "38 sq m" },
      { label: "Second En-Suite Bedroom", size: "32 sq m" },
      { label: "Architectural Kitchen & Utility", size: "22 sq m" },
      { label: "Foyer & Guest Powder Room", size: "12 sq m" },
    ],
  },
  {
    id: "lavington-courtyard-3br",
    code: "KBO-05",
    name: "Lavington Cedar 3BR Residence",
    location: "Lavington",
    address: "James Gichuru Enclave, Lavington",
    tier: "Sky 3BR Residences",
    bedrooms: 3,
    bathrooms: 4,
    areaSqm: 252,
    priceKsh: 36500000,
    priceUsd: 281000,
    status: "Available",
    paymentBadge: "30% Deposit · Move-In Ready",
    yieldPct: "7.9%",
    completion: "Ready for Occupation",
    image: "/images/penthouse-interior.webp",
    architectNote:
      "Low-density boutique block of just 18 residences surrounded by mature cedar canopy, minutes from international schools.",
    features: [
      "Only 2 residences per floor",
      "Heated lap pool & private gym pavilion",
      "Family TV snug + dedicated study alcove",
      "2 covered parking bays + visitor court",
    ],
    floorPlanRooms: [
      { label: "Living Salon & Cedar Terrace", size: "76 sq m" },
      { label: "Primary Bedroom Suite", size: "48 sq m" },
      { label: "2 En-Suite Family Bedrooms", size: "62 sq m" },
      { label: "Family Lounge & Study", size: "30 sq m" },
      { label: "Kitchen, Laundry & DSQ", size: "36 sq m" },
    ],
  },
  {
    id: "kilimani-atelier-2br",
    code: "KBO-06",
    name: "Kilimani Atelier 2BR Loft",
    location: "Kilimani",
    address: "Dennis Pritt Road, Kilimani, Nairobi",
    tier: "Mid-Rise 2BR Suites",
    bedrooms: 2,
    bathrooms: 2,
    areaSqm: 148,
    priceKsh: 18500000,
    priceUsd: 143000,
    status: "Last 2 Units",
    paymentBadge: "0% 24-Month Off-Plan",
    yieldPct: "9.4%",
    completion: "Q3 2026 Ready",
    image: "/images/hero-residence.webp",
    architectNote:
      "Minimalist bronze-and-concrete loft residence tailored for young founders, diaspora investors, and short-stay executive portfolios.",
    features: [
      "Turnkey serviced-apartment management option",
      "Rooftop sunset terrace & espresso bar",
      "Smart keyless access & fiber backbone",
      "20% booking deposit secures fixed KSh price",
    ],
    floorPlanRooms: [
      { label: "Loft Living & Dining Gallery", size: "54 sq m" },
      { label: "Primary Bedroom Suite", size: "36 sq m" },
      { label: "Second Bedroom & Bath", size: "30 sq m" },
      { label: "Minimalist Kitchen & Bar", size: "18 sq m" },
      { label: "Private Loggia", size: "10 sq m" },
    ],
  },
];

export function formatKsh(amount: number): string {
  return `KSh ${Math.round(amount).toLocaleString("en-KE")}`;
}

export function formatKshCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000;
    return `KSh ${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`;
  }
  return formatKsh(amount);
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export const WHATSAPP_NUMBER = "254113196070";
export const CONTACT_EMAIL = "sales@kiboresidences.co.ke";
export const STUDIO_ADDRESS = "Riverside Drive, Westlands, Nairobi";

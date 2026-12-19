export interface CollectionItem {
  id: string;
  name: string;
  category: "peafowl" | "breeding";
  bloodline: string;
  subtitle: string;
  availability: string;
  priceRange: string;
  pricePKR?: number;
  inStock?: boolean;
  ageStage: string;
  origin: string;
  description: string;
  highlights: string[];
  image: string;
}

export interface MembershipPlan {
  id: "VIP Monthly" | "VIP Yearly";
  name: string;
  price: string;
  unit: string;
  featured: boolean;
  kicker?: string;
  features: string[];
}

export const FARM_INFO = {
  brandName: "Razzaq Jathool Birds",
  manager: "Hunan Jutt",
  phone: "+92 341 7975790",
  whatsappNumber: "923417975790",
  whatsappUrl: "https://wa.me/923417975790?s=t",
  email: "hunanjutt0@gmail.com",
  location: "Sangla Hill, Punjab, Pakistan",
  easypaisaNumber: "03456290018",
  easypaisaAccount: "Razzaq Ullah",
  instagramUrl: "https://www.instagram.com/secret.boy701?igsh=MWx0cDhhNHk3dXpjYw==",
  tiktokUrl: "https://www.tiktok.com/@h____j11?_r=1&_t=ZS-95kVL6RBgfY",
};

export const HERO_IMAGE = "/src/assets/images/hero_peacock_1797658095548.jpg";

export const BLOODLINES: { name: string; targetCollectionId: string }[] = [
  { name: "Indian Blue", targetCollectionId: "indian-blue" },
  { name: "Java Green", targetCollectionId: "spalding-java" },
  { name: "White Peafowl", targetCollectionId: "white-peacock" },
  { name: "Pied Peafowl", targetCollectionId: "breeding-pairs" },
  { name: "Cameo", targetCollectionId: "peachicks-eggs" },
  { name: "Spalding", targetCollectionId: "spalding-java" },
];

export const COLLECTIONS: CollectionItem[] = [
  {
    id: "indian-blue",
    name: "Indian Blue Peafowl",
    category: "peafowl",
    bloodline: "Indian Blue",
    subtitle: "Signature Bloodline",
    availability: "Available",
    priceRange: "PKR 22,000 – 45,000",
    ageStage: "12 – 36 Months",
    origin: "Sangla Hill Sanctuary",
    description:
      "Classic purebred Pavo cristatus with rich sapphire-blue neck plumage, symmetric eye-spotted train feathers, and robust genetics suited to estate gardens and breeding aviaries across Pakistan.",
    highlights: [
      "Health-checked and dewormed prior to dispatch",
      "Strong full-fan train symmetry in mature cocks",
      "Nationwide ventilated crate transport",
    ],
    image: "/src/assets/images/collection_indian_blue_1797658096058.jpg",
  },
  {
    id: "white-peacock",
    name: "White Peacock",
    category: "peafowl",
    bloodline: "White Peafowl",
    subtitle: "Rare Leucistic",
    availability: "Limited Stock",
    priceRange: "PKR 55,000 – 110,000",
    ageStage: "18 – 36 Months",
    origin: "Select Breeding Pens",
    description:
      "Graceful pure white peafowl prized by collectors and formal courtyards. Hand-raised in shaded aviaries to protect immaculate ivory feather condition throughout the moulting season.",
    highlights: [
      "True recessive white plumage line",
      "Calm temperament accustomed to estate settings",
      "Video verification provided before booking",
    ],
    image: "/src/assets/images/collection_white_peacock_1797658096375.jpg",
  },
  {
    id: "spalding-java",
    name: "Spalding & Java",
    category: "peafowl",
    bloodline: "Spalding",
    subtitle: "Exotic High-Percent",
    availability: "By Inquiry",
    priceRange: "PKR 95,000 – 240,000",
    ageStage: "24+ Months",
    origin: "Imported-Line Stud",
    description:
      "Distinguished high-percentage Spalding and Java Green bloodlines known for emerald scaled breast feathers, taller upright posture, expressive crest plumes, and striking seasonal displays.",
    highlights: [
      "Verified tall stance and bronzed wing coverts",
      "Climate-adapted across Punjab and southern plains",
      "Direct breeder guidance on aviary setup",
    ],
    image: "/src/assets/images/collection_spalding_java_1797658096031.jpg",
  },
  {
    id: "breeding-pairs",
    name: "Breeding Pairs",
    category: "breeding",
    bloodline: "Pied Peafowl",
    subtitle: "Proven Pairs",
    availability: "Available",
    priceRange: "PKR 60,000 – 185,000",
    ageStage: "2 – 4 Years",
    origin: "Sangla Hill Stud Farm",
    description:
      "Carefully matched cock-and-hen breeding pairs selected for fertility, clean lineage, and complementary plumage traits including Blue, White, Pied, and Spalding combinations.",
    highlights: [
      "Unrelated pairings to protect flock vigor",
      "Seasonal nutrition and nesting consultation",
      "Optional trio configurations on request",
    ],
    image: "/src/assets/images/collection_breeding_pairs_1797658097226.jpg",
  },
  {
    id: "peachicks-eggs",
    name: "Peachicks & Eggs",
    category: "breeding",
    bloodline: "Cameo",
    subtitle: "Seasonal Hatchery",
    availability: "Seasonal",
    priceRange: "PKR 4,500 – 18,000",
    ageStage: "Hatching Eggs & 1–6 Mo",
    origin: "Controlled Incubator",
    description:
      "Fresh fertile hatching eggs collected daily during breeding season and well-started peachicks raised on balanced starter rations across Indian Blue, Cameo, White, and Pied lines.",
    highlights: [
      "Candled fertility checks during peak season",
      "Shock-cushioned insulated egg dispatch",
      "Starter feeding schedule included with every order",
    ],
    image: "/src/assets/images/collection_peachicks_eggs_1797658096852.jpg",
  },
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "VIP Monthly",
    name: "VIP Monthly",
    price: "299",
    unit: "PKR / mo",
    featured: false,
    features: [
      "Ad-Free Browsing Experience",
      "VIP Member Designation on Profile",
      "Priority WhatsApp Inquiry Response",
    ],
  },
  {
    id: "VIP Yearly",
    name: "VIP Yearly",
    price: "2,499",
    unit: "PKR / yr",
    featured: true,
    kicker: "Best Value",
    features: [
      "Ad-Free Access for a Full Year",
      "Gold Crown Member Designation",
      "Early Bird Breeding Season Offers",
    ],
  },
];

export const STUD_PILLARS = [
  {
    index: "01.",
    title: "Curated Bloodline Pairing",
    description:
      "Unrelated pairings across Indian Blue, White, Pied, Cameo, Java Green, and Spalding lines preserve posture, plumage sheen, and vitality.",
  },
  {
    index: "02.",
    title: "Nationwide Safe Dispatch",
    description:
      "Climate-conscious ventilated crates and scheduled overnight transport connect our Sangla Hill farm with collectors across Pakistan.",
  },
  {
    index: "03.",
    title: "Private Farm Appointments",
    description:
      "Inspect mature cocks, breeding pens, and young stock in person at Sangla Hill, Punjab by scheduling a quiet guided visit.",
  },
];

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${FARM_INFO.whatsappNumber}?s=t`;
  if (!message || !message.trim()) return base;
  return `${base}&text=${encodeURIComponent(message)}`;
}

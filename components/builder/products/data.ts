export type ProductStatus = "Verified" | "AI mapped" | "Flagged" | "Draft";

export type Product = {
  id: number | string;
  name: string;
  supplier: string;
  room: string;
  category: string;
  status: ProductStatus;
  image: string;
  imagePosition: string;
  description?: string;
  mainCategory?: string;
  displayHomeId?: string | null;
  roomId?: string | null;
  createdAt?: string | null;
};

export const productStats = [
  { label: "Total products", value: "74", note: "All products in library", tone: "gold" },
  { label: "Verified & live", value: "65", note: "87.8% of total", tone: "green" },
  { label: "Pending AI review", value: "6", note: "8.1% of total", tone: "amber" },
  { label: "Flagged products", value: "3", note: "4.1% of total", tone: "red" },
] as const;

export const productCategories = ["All products", "Flooring", "Benchtops", "Cabinetry", "Tapware", "Appliances"] as const;

export const products: Product[] = [
  { id: 1, name: "Calacatta Quartz 20mm", supplier: "Caesarstone", room: "Kitchen", category: "Benchtops", status: "Verified", image: "/builder_section.png", imagePosition: "center 62%" },
  { id: 2, name: "Coastal Oak 6mm", supplier: "Hybrid Floors", room: "Living", category: "Flooring", status: "Verified", image: "/hero.png", imagePosition: "center 72%" },
  { id: 3, name: "Shaker Profile Cabinetry", supplier: "Polytec", room: "Kitchen", category: "Cabinetry", status: "AI mapped", image: "/builder_section.png", imagePosition: "right 58%" },
  { id: 4, name: "Unidentified Tapware", supplier: "Unidentified", room: "Bathroom", category: "Tapware", status: "Flagged", image: "/supplier_section.png", imagePosition: "center 64%" },
] as const;

export const flaggedProducts = [
  { name: "Unidentified Stone Surface", room: "Kitchen", confidence: "42%", image: "/builder_section.png", imagePosition: "center 66%" },
  { name: "Unidentified Timber Floor", room: "Living", confidence: "38%", image: "/hero.png", imagePosition: "center 74%" },
  { name: "Unidentified Tapware", room: "Ensuite", confidence: "35%", image: "/supplier_section.png", imagePosition: "center 63%" },
] as const;

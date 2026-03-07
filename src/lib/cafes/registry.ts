import type { CafeProvider } from "./types";
import { mammothHyoryeong } from "./mammoth-hyoryeong";
import { pascucciSeocho } from "./pascucci-seocho";

const CAFE_REGISTRY: Record<string, CafeProvider> = {
  [mammothHyoryeong.id]: mammothHyoryeong,
  [pascucciSeocho.id]: pascucciSeocho,
};

export function getCafe(id: string): CafeProvider | undefined {
  return CAFE_REGISTRY[id];
}

export function getAllCafes(): CafeProvider[] {
  return Object.values(CAFE_REGISTRY);
}

import type { CafeProvider } from "./types";
import { mammothHyoryeong } from "./mammoth-hyoryeong";

const CAFE_REGISTRY: Record<string, CafeProvider> = {
  [mammothHyoryeong.id]: mammothHyoryeong,
};

export function getCafe(id: string): CafeProvider | undefined {
  return CAFE_REGISTRY[id];
}

export function getAllCafes(): CafeProvider[] {
  return Object.values(CAFE_REGISTRY);
}

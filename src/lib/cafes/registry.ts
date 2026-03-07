import type { CafeProvider } from "./types";
import { mammothHyoryeong } from "./mammoth-hyoryeong";
import { pascucciSeocho } from "./pascucci-seocho";
import { tomntomsSeoulgo } from "./tomntoms-seoulgo";

const CAFE_REGISTRY: Record<string, CafeProvider> = {
  [mammothHyoryeong.id]: mammothHyoryeong,
  [pascucciSeocho.id]: pascucciSeocho,
  [tomntomsSeoulgo.id]: tomntomsSeoulgo,
};

export function getCafe(id: string): CafeProvider | undefined {
  return CAFE_REGISTRY[id];
}

export function getAllCafes(): CafeProvider[] {
  return Object.values(CAFE_REGISTRY);
}

import type { MenuCategory } from "@/types";

export type AddonOptions = Record<string, { label: string; price: number }>;

export interface CafeProvider {
  id: string;
  brand: string;
  branchName: string;
  displayName: string;
  emoji: string;
  logo?: string;
  menu: MenuCategory[];
  addonOptions: AddonOptions;
}

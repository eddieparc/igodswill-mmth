import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

type Size = "S" | "M" | "L";

interface CategoryItemListResponse {
  result?: {
    resultData?: {
      categoryList?: ApiCategory[];
    };
  };
}

interface ItemDetailsResponse {
  result?: {
    resultData?: {
      itemOptionList?: ApiOptionGroup[];
    };
  };
}

interface ApiCategory {
  categoryId: string;
  categoryName: string;
  itemList: ApiItem[];
}

interface ApiItem {
  itemCode: string;
  itemName: string;
  salePrice: number | string;
  sImg?: string;
}

interface ApiOptionGroup {
  optionName: string;
  optionGoodsList?: ApiOptionGoods[];
}

interface ApiOptionGoods {
  goodsName: string;
  salePrice: string;
}

interface GroupedItem {
  id: string;
  name: string;
  category: string;
  prices: Partial<Record<Size, number>>;
  hasHot: boolean;
  hasIce: boolean;
  isFood: boolean;
  firstItemCode: string;
  imageUrl?: string;
}

const API_URL = "https://www.happyorder.co.kr/api";
const BRAND_CODE = "PCpas";
const STORE_CODE = "0020507";
const ORDER_TYPE = "D";
const ORDER_DETAIL = "O";
const SAMPLE_ITEM_CODE = "PC0531672076";
const IMAGE_BASE_URL = "https://file.happyorder.co.kr/image/prod";

const SKIP_CATEGORIES = new Set(["NEW", "추천제품"]);

const FOOD_CATEGORIES = new Set([
  "베이커리 &델리",
  "조각케이크",
  "홈카페",
  "선물세트",
  "조각케익 페어링",
  "빙수&젤라또",
]);

const CATEGORY_META: Record<string, { id: string; emoji: string }> = {
  커피: { id: "coffee", emoji: "☕" },
  그라니따: { id: "granita", emoji: "🧊" },
  음료: { id: "beverage", emoji: "🥤" },
  TEA: { id: "tea", emoji: "🍵" },
  "빙수&젤라또": { id: "gelato", emoji: "🍨" },
  "베이커리 &델리": { id: "bakery", emoji: "🍞" },
  조각케이크: { id: "cake", emoji: "🍰" },
  홈카페: { id: "homecafe", emoji: "🏠" },
  선물세트: { id: "gift", emoji: "🎁" },
  "조각케익 페어링": { id: "cake-pairing", emoji: "🎂" },
};

const SIZE_MAP: Record<string, Size> = {
  R: "S",
  L: "M",
  V: "L",
};

const ADDON_KEY_MAP: Record<string, string> = {
  "골드샷추가": "goldShot",
  "디카페인변경": "decafChange",
  "바닐라시럽추가": "vanillaSyrup",
  "카라멜시럽추가": "caramelSyrup",
  "초코시럽추가": "chocoSyrup",
  "헤이즐넛시럽추가": "hazelnutSyrup",
};

const ADDON_ORDER = [
  "goldShot",
  "decafChange",
  "vanillaSyrup",
  "caramelSyrup",
  "chocoSyrup",
  "hazelnutSyrup",
] as const;

const ORDER_DATE = getTodayYmd();

async function main(): Promise<void> {
  const [categoryList, itemOptionList] = await Promise.all([
    fetchCategoryList(),
    fetchItemOptions(SAMPLE_ITEM_CODE),
  ]);

  const addonOptions = buildAddonOptions(itemOptionList);
  const menuData = buildMenuData(categoryList);

  const output = generateMenuFileText(addonOptions, menuData);
  const outputPath = resolve(process.cwd(), "src/lib/cafes/pascucci-seocho/menu.ts");

  await writeFile(outputPath, output, "utf8");
  console.log(`Generated ${outputPath}`);
}

async function fetchCategoryList(): Promise<ApiCategory[]> {
  const payload = {
    apiPath: "/ho/product/categoryItemList",
    brandCode: BRAND_CODE,
    storeCode: STORE_CODE,
    orderType: ORDER_TYPE,
    orderDetail: ORDER_DETAIL,
    orderDate: ORDER_DATE,
    categoryId: "",
    latitude: "127.014215239186",
    longitude: "37.4802401962069",
    orderTime: "",
    channelCode: "",
  };

  const response = await postJson<CategoryItemListResponse>(payload);
  return response.result?.resultData?.categoryList ?? [];
}

async function fetchItemOptions(itemCode: string): Promise<ApiOptionGroup[]> {
  const payload = {
    apiPath: "/ho/product/itemDetails",
    itemCode,
    brandCode: BRAND_CODE,
    storeCode: STORE_CODE,
    orderType: ORDER_TYPE,
    orderDetail: ORDER_DETAIL,
    orderDate: ORDER_DATE,
    channelCode: "",
  };

  const response = await postJson<ItemDetailsResponse>(payload);
  return response.result?.resultData?.itemOptionList ?? [];
}

async function postJson<T>(payload: object): Promise<T> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

function buildAddonOptions(optionGroups: ApiOptionGroup[]): Record<string, { label: string; price: number }> {
  const found = new Map<string, { label: string; price: number }>();

  for (const group of optionGroups) {
    const goodsList = group.optionGoodsList ?? [];

    for (const goods of goodsList) {
      const rawLabel = (goods.goodsName ?? "").trim();
      const normalizedLabel = normalizeAddonLabel(rawLabel);
      const compactLabel = normalizedLabel.replace(/\s+/g, "");
      const price = Number(goods.salePrice ?? 0);

      if (!normalizedLabel || Number.isNaN(price) || price <= 0) {
        continue;
      }

      if (rawLabel.includes("선택안함") || rawLabel.includes("연하게") || rawLabel.includes("머그컵") || rawLabel.includes("일회용컵")) {
        continue;
      }

      const key = ADDON_KEY_MAP[compactLabel];
      if (!key) {
        continue;
      }

      found.set(key, { label: compactLabel, price });
    }
  }

  const result: Record<string, { label: string; price: number }> = {};
  for (const key of ADDON_ORDER) {
    const value = found.get(key);
    if (value) {
      result[key] = value;
    }
  }

  return result;
}

function buildMenuData(categories: ApiCategory[]): Array<{
  id: string;
  name: string;
  emoji: string;
  items: Array<{
    id: string;
    name: string;
    category: string;
    prices: Partial<Record<Size, number>>;
    hasHot: boolean;
    hasIce: boolean;
    isFood: boolean;
      imageUrl?: string;
  }>;
}> {
  const output: Array<{
    id: string;
    name: string;
    emoji: string;
    items: Array<{
      id: string;
      name: string;
      category: string;
      prices: Partial<Record<Size, number>>;
      hasHot: boolean;
      hasIce: boolean;
      isFood: boolean;
      imageUrl?: string;
    }>;
  }> = [];

  for (const category of categories) {
    const normalizedCategoryName = normalizeCategoryName(category.categoryName);
    if (SKIP_CATEGORIES.has(normalizedCategoryName)) {
      continue;
    }

    const meta = CATEGORY_META[normalizedCategoryName];
    if (!meta) {
      continue;
    }

    const grouped = new Map<string, GroupedItem>();
    const slugCount = new Map<string, number>();

    for (const item of category.itemList ?? []) {
      const parsed = parseItemName(item.itemName, normalizedCategoryName);
      const price = Number(item.salePrice ?? 0);
      if (!parsed.baseName || Number.isNaN(price) || price <= 0) {
        continue;
      }

      const isFood = FOOD_CATEGORIES.has(normalizedCategoryName);
      const existing = grouped.get(parsed.baseName);

      if (!existing) {
        const baseSlug = slugify(parsed.baseName);
        const count = (slugCount.get(baseSlug) ?? 0) + 1;
        slugCount.set(baseSlug, count);
        const itemId = count === 1 ? baseSlug : `${baseSlug}-${count}`;

        grouped.set(parsed.baseName, {
          id: itemId,
          name: parsed.baseName,
          category: meta.id,
          prices: { [parsed.size]: price },
          hasHot: parsed.hasHot,
          hasIce: parsed.hasIce,
          isFood,
          firstItemCode: item.itemCode,
          imageUrl: item.sImg ? `${IMAGE_BASE_URL}${item.sImg}` : undefined,
        });

        continue;
      }

      existing.prices[parsed.size] = price;
      existing.hasHot = existing.hasHot || parsed.hasHot;
      existing.hasIce = existing.hasIce || parsed.hasIce;
    }

    const items = Array.from(grouped.values()).map((groupedItem) => ({
      id: groupedItem.id || groupedItem.firstItemCode,
      name: groupedItem.name,
      category: groupedItem.category,
      prices: sortPrices(groupedItem.prices),
      hasHot: groupedItem.isFood ? false : groupedItem.hasHot,
      hasIce: groupedItem.isFood ? false : groupedItem.hasIce,
      isFood: groupedItem.isFood,
      ...(groupedItem.imageUrl ? { imageUrl: groupedItem.imageUrl } : {}),
    }));

    if (items.length === 0) {
      continue;
    }

    output.push({
      id: meta.id,
      name: normalizedCategoryName,
      emoji: meta.emoji,
      items,
    });
  }

  return output;
}

function parseItemName(itemName: string, categoryName: string): {
  baseName: string;
  size: Size;
  hasHot: boolean;
  hasIce: boolean;
} {
  const trimmed = (itemName ?? "").trim();

  if (categoryName === "TEA") {
    return parseTeaItemName(trimmed);
  }

  let name = trimmed;
  let size: Size = "M";

  const leadingSizeMatch = name.match(/^\(([RrLlVv])\)\s*/);
  if (leadingSizeMatch) {
    size = SIZE_MAP[leadingSizeMatch[1].toUpperCase()] ?? "M";
    name = name.slice(leadingSizeMatch[0].length).trim();
  }

  name = name.replace(/^[A-Za-z]{1,3}\)\s*/, "").trim();

  if (name.startsWith("핫 ")) {
    name = name.slice("핫 ".length).trim();
  } else if (name.startsWith("핫")) {
    name = name.slice("핫".length).trim();
  }

  const hasIce = name.includes("아이스");
  if (name.startsWith("아이스 ")) {
    name = name.slice("아이스 ".length).trim();
  } else if (name.startsWith("아이스")) {
    name = name.slice("아이스".length).trim();
  }

  return {
    baseName: name,
    size,
    hasHot: !hasIce,
    hasIce,
  };
}

function normalizeAddonLabel(label: string): string {
  return label
    .replace(/\(\+?\d+\s*원?\)/g, "")
    .replace(/\(\+?\d+\)/g, "")
    .trim();
}

function parseTeaItemName(itemName: string): {
  baseName: string;
  size: Size;
  hasHot: boolean;
  hasIce: boolean;
} {
  let name = itemName.trim();
  let hasIce = false;

  if (name.startsWith("아이스차)")) {
    hasIce = true;
    name = name.slice("아이스차)".length).trim();
  } else if (name.startsWith("차)")) {
    name = name.slice("차)".length).trim();
  }

  let size: Size = "M";
  const trailingSizeMatch = name.match(/\(([RrLlVv])\)\s*$/);
  if (trailingSizeMatch) {
    size = SIZE_MAP[trailingSizeMatch[1].toUpperCase()] ?? "M";
    name = name.slice(0, -trailingSizeMatch[0].length).trim();
  }

  return {
    baseName: name,
    size,
    hasHot: !hasIce,
    hasIce,
  };
}

function normalizeCategoryName(name: string): string {
  const decoded = (name ?? "").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();

  if (decoded.includes("베이커리") && decoded.includes("델리")) {
    return "베이커리 &델리";
  }

  if (decoded.includes("빙수") && decoded.includes("젤라또")) {
    return "빙수&젤라또";
  }

  if (decoded.toUpperCase() === "TEA") {
    return "TEA";
  }

  return decoded;
}

function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^0-9a-zA-Z가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || "item";
}

function sortPrices(prices: Partial<Record<Size, number>>): Partial<Record<Size, number>> {
  const ordered: Partial<Record<Size, number>> = {};
  for (const size of ["S", "M", "L"] as const) {
    const value = prices[size];
    if (typeof value === "number") {
      ordered[size] = value;
    }
  }
  return ordered;
}

function formatPrices(prices: Partial<Record<Size, number>>): string {
  const parts: string[] = [];
  for (const size of ["S", "M", "L"] as const) {
    const value = prices[size];
    if (typeof value === "number") {
      parts.push(`${size}: ${value}`);
    }
  }
  return `{ ${parts.join(", ")} }`;
}

function generateMenuFileText(
  addonOptions: Record<string, { label: string; price: number }>,
  menuData: Array<{
    id: string;
    name: string;
    emoji: string;
    items: Array<{
      id: string;
      name: string;
      category: string;
      prices: Partial<Record<Size, number>>;
      hasHot: boolean;
      hasIce: boolean;
      isFood: boolean;
      imageUrl?: string;
    }>;
  }>,
): string {
  const addonLines = Object.entries(addonOptions).map(
    ([key, value]) => `  ${key}: { label: ${q(value.label)}, price: ${value.price} },`,
  );

  const categoryBlocks = menuData.map((category) => {
    const itemBlocks = category.items.map((item) => {
      return [
        "      {",
        `        id: ${q(item.id)},`,
        `        name: ${q(item.name)},`,
        `        category: ${q(item.category)},`,
        `        prices: ${formatPrices(item.prices)},`,
        `        hasHot: ${item.hasHot},`,
        `        hasIce: ${item.hasIce},`,
        `        isFood: ${item.isFood},`,
        ...(item.imageUrl ? [`        imageUrl: ${q(item.imageUrl)},`] : []),
        "      },",
      ].join("\n");
    });

    return [
      "  {",
      `    id: ${q(category.id)},`,
      `    name: ${q(category.name)},`,
      `    emoji: ${q(category.emoji)},`,
      "    items: [",
      itemBlocks.join("\n"),
      "    ],",
      "  },",
    ].join("\n");
  });

  return [
    'import type { MenuCategory } from "@/types";',
    'import type { AddonOptions } from "../types";',
    "",
    "export const ADDON_OPTIONS: AddonOptions = {",
    ...addonLines,
    "};",
    "",
    "export const MENU_DATA: MenuCategory[] = [",
    ...categoryBlocks,
    "];",
    "",
  ].join("\n");
}

function getTodayYmd(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const date = String(now.getDate()).padStart(2, "0");
  return `${year}${month}${date}`;
}

function q(value: string): string {
  return JSON.stringify(value);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

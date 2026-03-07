import type { OrderItem, SessionData, SettlementSummary } from "@/types";

/**
 * 매장 전달용 — 메뉴별 수량만 간결하게
 */
export function formatForStore(orders: OrderItem[], cafeName: string): string {
  const grouped = groupOrdersByMenu(orders);
  const lines = [`📋 ${cafeName} 주문서`, ""];

  for (const [key, items] of Object.entries(grouped)) {
    const totalQty = items.reduce((sum, o) => sum + o.quantity, 0);
    lines.push(`• ${key} × ${totalQty}`);
  }

  return lines.join("\n");
}

/**
 * 전체 주문서 — 메뉴별 요약 + 개인별 목록 + 정산
 */
export function formatFullOrder(
  session: SessionData,
  orders: OrderItem[],
  settlement: SettlementSummary,
  cafeName: string
): string {
  const date = new Date(session.createdAt).toLocaleDateString("ko-KR");
  const lines = [
    `📋 ${cafeName} 주문서`,
    `${date} ${session.title}`,
    "",
    "[메뉴별 수량]",
  ];

  const grouped = groupOrdersByMenu(orders);
  for (const [key, items] of Object.entries(grouped)) {
    const totalQty = items.reduce((sum, o) => sum + o.quantity, 0);
    lines.push(`• ${key} × ${totalQty}`);
  }

  lines.push("", "[개인별 주문]");
  for (const person of settlement.persons) {
    const itemNames = person.items
      .map((o) => formatOrderLabel(o))
      .join(", ");
    lines.push(`• ${person.name}: ${itemNames} (${person.totalAmount.toLocaleString()}원)`);
  }

  lines.push(
    "",
    `총 금액: ${settlement.totalAmount.toLocaleString()}원`
  );

  if (settlement.subsidy > 0) {
    const subsidyMode = session.subsidyMode ?? "total";
    if (subsidyMode === "perPerson" && settlement.participantCount > 0) {
      lines.push(
        `교회 지원금: ${session.subsidy.toLocaleString()}원 × ${settlement.participantCount}명 = ${settlement.subsidy.toLocaleString()}원`
      );
    } else {
      lines.push(`교회 지원금: ${settlement.subsidy.toLocaleString()}원`);
    }
    lines.push(`자부담 총액: ${settlement.selfPayTotal.toLocaleString()}원`);
    if (session.splitMode === "individual") {
      lines.push(`정산 방식: 각자 계산 (초과분 본인 부담)`);
      for (const person of settlement.persons) {
        lines.push(`  • ${person.name}: ${person.selfPay.toLocaleString()}원`);
      }
    } else {
      lines.push(`1인당 자부담: ${settlement.perPersonSelfPay.toLocaleString()}원`);
    }
  }

  return lines.join("\n");
}

/**
 * 클립보드 복사
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ===== Helpers =====

function formatOrderLabel(order: OrderItem): string {
  const parts = [order.menuName];
  if (order.temperature) parts.push(order.temperature);
  if (order.size) parts.push(order.size);
  const optionLabels = (order.options ?? []).map((o) => o.label).join(", ");
  if (optionLabels) parts.push(`(${optionLabels})`);
  return parts.join(" ");
}

/**
 * 메뉴명+옵션 기준으로 그룹핑 (수량 합산용)
 */
function groupOrdersByMenu(orders: OrderItem[]): Record<string, OrderItem[]> {
  const grouped: Record<string, OrderItem[]> = {};

  for (const order of orders) {
    const key = formatOrderLabel(order);
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(order);
  }

  return grouped;
}

/**
 * 단톡방 공유용 — 정산 요청 내역 (누가 얼마 내야 하는지)
 */
export function formatSettlementRequest(
  session: SessionData,
  settlement: SettlementSummary,
  cafeName: string
): string {
  const date = new Date(session.createdAt).toLocaleDateString("ko-KR");
  const lines = [
    `💰 ${cafeName} 정산 요청`,
    `${date} ${session.title}`,
    "",
    `총 주문: ${settlement.totalAmount.toLocaleString()}원`,
  ];

  if (settlement.subsidy > 0) {
    const subsidyMode = session.subsidyMode ?? "total";
    if (subsidyMode === "perPerson" && settlement.participantCount > 0) {
      lines.push(
        `지원금: -${session.subsidy.toLocaleString()}원 × ${settlement.participantCount}명 = -${settlement.subsidy.toLocaleString()}원`
      );
    } else {
      lines.push(`지원금: -${settlement.subsidy.toLocaleString()}원`);
    }
    lines.push(`자부담: ${settlement.selfPayTotal.toLocaleString()}원`);
  }

  lines.push("");

  if (session.splitMode === "equal") {
    lines.push(`✅ 1인당 ${settlement.perPersonSelfPay.toLocaleString()}원 (균등 분할)`);
  } else {
    const modeLabel = session.splitMode === "individual" ? "각자 계산" : "주문 비례";
    lines.push(`👤 개인별 정산 (${modeLabel})`);
  }

  if (settlement.persons.length > 0) {
    lines.push("");
    for (const person of settlement.persons) {
      const itemNames = person.items
        .map((o) => {
          const label = formatOrderLabel(o);
          return o.quantity > 1 ? `${label} ×${o.quantity}` : label;
        })
        .join(", ");
      lines.push(`• ${person.name}: ${itemNames} (${person.totalAmount.toLocaleString()}원) → 자부담 ${person.selfPay.toLocaleString()}원`);
    }
  }

  return lines.join("\n");
}

import type { SessionData, OrderItem, SettlementSummary } from "@/types";

/**
 * 정산 데이터를 계산합니다.
 * SettlementTab과 OrderTab에서 공통으로 사용합니다.
 */
export function calculateSettlement(
  session: SessionData,
  orders: OrderItem[]
): SettlementSummary {
  const subsidyMode = session.subsidyMode ?? "total";
  const participantCount = new Set(orders.map((o) => o.personName)).size;

  const totalAmount = orders.reduce(
    (sum, o) => sum + o.unitPrice * o.quantity,
    0
  );

  const totalSubsidy =
    subsidyMode === "perPerson"
      ? session.subsidy * participantCount
      : session.subsidy;
  const selfPayTotal = Math.max(0, totalAmount - totalSubsidy);

  const personMap = new Map<string, OrderItem[]>();
  for (const order of orders) {
    const list = personMap.get(order.personName) || [];
    list.push(order);
    personMap.set(order.personName, list);
  }

  const perPersonSelfPay =
    participantCount > 0 ? Math.ceil(selfPayTotal / participantCount) : 0;

  const persons = Array.from(personMap.entries()).map(([name, items]) => {
    const personTotal = items.reduce(
      (sum, o) => sum + o.unitPrice * o.quantity,
      0
    );
    let selfPay: number;
    if (session.splitMode === "individual") {
      // 각자 계산: 인당 지원금 초과분만 본인 부담
      const perPersonSubsidy =
        subsidyMode === "perPerson"
          ? session.subsidy
          : participantCount > 0
            ? Math.floor(totalSubsidy / participantCount)
            : 0;
      selfPay = Math.max(0, personTotal - perPersonSubsidy);
    } else if (session.splitMode === "proportional" && totalAmount > 0) {
      selfPay = Math.ceil((personTotal / totalAmount) * selfPayTotal);
    } else {
      selfPay = perPersonSelfPay;
    }
    return { name, totalAmount: personTotal, selfPay, items };
  });

  // individual 모드: selfPayTotal = 개인별 selfPay 합산 (미사용 지원금 소멸)
  const actualSelfPayTotal =
    session.splitMode === "individual"
      ? persons.reduce((sum, p) => sum + p.selfPay, 0)
      : selfPayTotal;
  const actualPerPersonSelfPay =
    session.splitMode === "individual" && participantCount > 0
      ? Math.ceil(actualSelfPayTotal / participantCount)
      : perPersonSelfPay;

  return {
    totalAmount,
    subsidy: totalSubsidy,
    selfPayTotal: actualSelfPayTotal,
    perPersonSelfPay: actualPerPersonSelfPay,
    participantCount,
    persons,
  };
}

// ===== Menu Types =====

export interface MenuOption {
  type: string; // e.g. "shot", "milk", "whipping"
  label: string; // e.g. "샷 추가", "두유 변경"
  price: number; // e.g. 500
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  prices: Partial<Record<"S" | "M" | "L", number>>;
  hasHot: boolean;
  hasIce: boolean;
  isFood: boolean; // true면 온도/사이즈 선택 없음
  availableOptions?: string[]; // 사용 가능한 옵션 타입 목록
  imageUrl?: string; // 상품 이미지 URL
}

export interface MenuCategory {
  id: string;
  name: string;
  emoji: string;
  items: MenuItem[];
}

// ===== Order Types =====

export interface OrderOption {
  type: string;
  label: string;
  price: number;
}

export interface OrderItem {
  id: number;
  sessionId: string;
  personName: string;
  menuItemId: string;
  menuName: string;
  temperature: string | null;
  size: string | null;
  options: OrderOption[];
  quantity: number;
  unitPrice: number;
  createdAt: string;
}

// ===== Session Types =====

export interface SessionData {
  id: string;
  cafeId: string;
  title: string;
  creatorName: string;
  subsidy: number;
  subsidyMode: "total" | "perPerson";
  splitMode: "equal" | "proportional" | "individual";
  isClosed: boolean;
  createdAt: string;
}

export interface ParticipantData {
  id: number;
  sessionId: string;
  name: string;
  joinedAt: string;
  isPass: boolean;
}

export interface SessionWithOrders extends SessionData {
  orders: OrderItem[];
  participants: ParticipantData[];
}

// ===== API Types =====

export interface CreateSessionRequest {
  title: string;
  cafeId: string;
  creatorName: string;
}

export interface CreateOrderRequest {
  personName: string;
  menuItemId: string;
  menuName: string;
  temperature?: string;
  size?: string;
  options?: OrderOption[];
  quantity?: number;
  unitPrice: number;
}

export interface UpdateSessionRequest {
  title?: string;
  isClosed?: boolean;
  subsidy?: number;
  splitMode?: "equal" | "proportional" | "individual";
  subsidyMode?: "total" | "perPerson";
}
// ===== Settlement Types =====

export interface PersonSettlement {
  name: string;
  totalAmount: number;
  selfPay: number;
  items: OrderItem[];
}

export interface SettlementSummary {
  totalAmount: number;
  subsidy: number;
  selfPayTotal: number;
  perPersonSelfPay: number;
  participantCount: number;
  persons: PersonSettlement[];
}

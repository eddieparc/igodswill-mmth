import {
  pgTable,
  text,
  integer,
  boolean,
  serial,
  timestamp,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // nanoid
  cafeId: text("cafe_id").default("mammoth-hyoryeong").notNull(),
  title: text("title").notNull(),
  creatorName: text("creator_name").notNull(),
  subsidy: integer("subsidy").default(0).notNull(),
  splitMode: text("split_mode").default("equal").notNull(), // 'equal' | 'proportional'
  subsidyMode: text("subsidy_mode").default("total").notNull(), // 'total' | 'perPerson'
  isClosed: boolean("is_closed").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  creatorToken: text("creator_token"), // 생성자 증명용 nanoid (클라이언트에만 반환)
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .references(() => sessions.id, { onDelete: "cascade" })
    .notNull(),
  personName: text("person_name").notNull(),
  menuItemId: text("menu_item_id").notNull(),
  menuName: text("menu_name").notNull(),
  temperature: text("temperature"), // 'HOT' | 'ICE' | null
  size: text("size"), // 'S' | 'M' | 'L' | null
  options: jsonb("options").default([]).notNull(), // [{type, label, price}]
  quantity: integer("quantity").default(1).notNull(),
  unitPrice: integer("unit_price").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Type exports
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

// Participants (joined but may not have ordered yet)
export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .references(() => sessions.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  userToken: text("user_token"), // 브라우저 고유 토큰 (본인 식별용)
  isPass: boolean("is_pass").default(false).notNull(), // 안 마시는 사람
}, (t) => [
  unique().on(t.sessionId, t.name),
]);

export type Participant = typeof participants.$inferSelect;
export type NewParticipant = typeof participants.$inferInsert;

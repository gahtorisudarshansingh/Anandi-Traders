import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("shop_orders", {
  receipt: text("receipt").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  customer: text("customer").notNull(),
  phone: text("phone").notNull(),
  items: text("items").notNull(),
  amount: integer("total_paise").notNull(),
  status: text("status").notNull().default("pending"),
  paymentId: text("payment_id").unique(),
  createdAt: integer("created_at").notNull(),
  paidAt: integer("paid_at"),
});

export const shop = sqliteTable("storefront", {
  id: integer("id").primaryKey(),
  version: integer("version").notNull(),
  config: text("config").notNull(),
  previous: text("previous"),
  updatedAt: integer("updated_at").notNull()
})

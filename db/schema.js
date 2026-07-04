// Drizzle schema for Neon Postgres. Source of truth for `drizzle-kit generate`
// (see drizzle.config.js) — migrations in db/migrations/ are generated from
// this file, not hand-edited.
//
// Ported from supabase/schema.sql. See db/migrations/0000_*.sql header (and
// the original neon/migrations/0001_init.sql draft it replaces) for notes on
// what changed: no RLS (access control moves to the api/ routes instead),
// and a placeholder `users` table stands in for Supabase's `auth.users`
// until an auth mechanism is chosen.
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  timestamp,
  numeric,
  integer,
  index,
  uniqueIndex,
  check,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const subscriptionTier = pgEnum('subscription_tier', ['basic', 'pro', 'premium'])
export const orderStatus = pgEnum('order_status', [
  'new',
  'contacted',
  'sourcing',
  'dispatched',
  'delivered',
  'cancelled',
])
export const shoeCategory = pgEnum('shoe_category', [
  'sneakers',
  'running',
  'basketball',
  'casual',
  'formal',
  'sandals',
  'boots',
  'kids',
])
export const paymentMethod = pgEnum('payment_method', ['cod_cash', 'cod_momo', 'paystack'])
export const paymentStatus = pgEnum('payment_status', ['pending', 'confirmed', 'failed'])
export const settlementStatus = pgEnum('settlement_status', ['pending', 'processing', 'paid'])

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique(),
  phone: text('phone').unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const vendors = pgTable('vendors', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').references(() => users.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  subscriptionTier: subscriptionTier('subscription_tier').notNull().default('basic'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id')
      .notNull()
      .references(() => vendors.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    brand: text('brand').notNull(),
    category: shoeCategory('category').notNull().default('sneakers'),
    price: numeric('price', { precision: 10, scale: 2 }).notNull(),
    description: text('description'),
    imageUrl: text('image_url'),
    sizes: integer('sizes').array().notNull().default(sql`'{}'::int[]`),
    featured: boolean('featured').notNull().default(false),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('products_brand_idx').on(table.brand),
    index('products_category_idx').on(table.category),
    index('products_price_idx').on(table.price),
    index('products_vendor_idx').on(table.vendorId),
    index('products_featured_idx').on(table.featured).where(sql`${table.featured}`),
    check('products_price_check', sql`${table.price} >= 0`),
  ]
)

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    buyerId: uuid('buyer_id').references(() => users.id, { onDelete: 'set null' }),
    size: integer('size').notNull(),
    status: orderStatus('status').notNull().default('new'),
    buyerName: text('buyer_name'),
    buyerPhone: text('buyer_phone'),
    note: text('note'),
    paymentMethod: paymentMethod('payment_method').notNull().default('cod_cash'),
    paymentStatus: paymentStatus('payment_status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('orders_product_idx').on(table.productId),
    index('orders_buyer_idx').on(table.buyerId),
    index('orders_status_idx').on(table.status),
    index('orders_payment_status_idx').on(table.paymentStatus),
  ]
)

// ============================================================================
// DELIVERY_CONFIRMATION
// One row per order, filled in once the rider hands the shoe over. Records
// what was actually collected (cash or MoMo) so it can be reconciled against
// the order's declared payment_method/amount in vendor_settlements.
// ============================================================================
export const deliveryConfirmation = pgTable('delivery_confirmation', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .unique()
    .references(() => orders.id, { onDelete: 'cascade' }),
  riderName: text('rider_name'),
  riderPhone: text('rider_phone'),
  amountCollected: numeric('amount_collected', { precision: 10, scale: 2 }),
  confirmedBy: text('confirmed_by'), // e.g. 'rider', 'vendor', 'buyer'
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// ============================================================================
// VENDOR_SETTLEMENTS
// Weekly reconciliation per vendor. Only relevant for payment methods where
// money passes through the platform before reaching the vendor (cod_momo
// today, paystack later) — cash COD is collected by the vendor/rider
// directly and never needs a payout here.
// ============================================================================
export const vendorSettlements = pgTable(
  'vendor_settlements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id')
      .notNull()
      .references(() => vendors.id, { onDelete: 'cascade' }),
    periodStart: timestamp('period_start', { withTimezone: true, mode: 'date' }).notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true, mode: 'date' }).notNull(),
    orderCount: integer('order_count').notNull().default(0),
    amountCollected: numeric('amount_collected', { precision: 10, scale: 2 }).notNull().default('0'),
    amountPaidOut: numeric('amount_paid_out', { precision: 10, scale: 2 }).notNull().default('0'),
    status: settlementStatus('status').notNull().default('pending'),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('vendor_settlements_period_key').on(table.vendorId, table.periodStart, table.periodEnd),
    index('vendor_settlements_vendor_idx').on(table.vendorId),
    index('vendor_settlements_status_idx').on(table.status),
  ]
)

export const wishlists = pgTable(
  'wishlists',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('wishlists_user_product_key').on(table.userId, table.productId),
    index('wishlists_user_idx').on(table.userId),
  ]
)

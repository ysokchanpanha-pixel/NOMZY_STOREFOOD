import { relations } from 'drizzle-orm';
import {
  boolean,
  int,
  json,
  mediumtext,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core';

export interface OpeningHourDay {
  day: string;
  open: string; // HH:mm 24h in Asia/Phnom_Penh
  close: string; // HH:mm 24h
  closed: boolean;
}

export interface ProductCustomizationGroup {
  id: string;
  title: string;
  type: 'single' | 'multiple';
  options: {
    id: string;
    label: string;
    priceDeltaCents: number;
  }[];
}

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  uid: varchar('uid', { length: 100 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  fullName: varchar('full_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 30 }).default('').notNull(),
  passwordHash: text('password_hash'),
  role: varchar('role', { length: 20 }).default('customer').notNull(), // 'customer' | 'admin'
  authProvider: varchar('auth_provider', { length: 20 }).default('password').notNull(), // 'google' | 'password'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const passwordResetCodes = mysqlTable('password_reset_codes', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  codeHash: varchar('code_hash', { length: 64 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  attempts: int('attempts').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = mysqlTable('categories', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  description: varchar('description', { length: 1000 }).default('').notNull(),
  imageUrl: mediumtext('image_url').notNull(),
  sortOrder: int('sort_order').default(0).notNull(),
});

export const products = mysqlTable('products', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  categoryId: int('category_id')
    .references(() => categories.id, { onDelete: 'set null' }),
  categoryName: varchar('category_name', { length: 100 }).notNull(),
  subCategory: varchar('sub_category', { length: 60 }).default('').notNull(), // e.g., 'Soft Drinks' | 'Signature Iced Drinks'
  description: text('description').notNull(),
  priceCents: int('price_cents').notNull(),
  imageUrl: mediumtext('image_url').notNull(),
  available: boolean('available').default(true).notNull(),
  featured: boolean('featured').default(false).notNull(),
  isSignatureDrink: boolean('is_signature_drink').default(false).notNull(),
  badge: varchar('badge', { length: 30 }), // 'Best Seller' | 'Popular' | 'New' | 'Signature' | null
  ratingTenths: int('rating_tenths').default(48).notNull(), // e.g., 49 = 4.9
  customizationsJson: json('customizations_json')
    .$type<ProductCustomizationGroup[]>()
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const addresses = mysqlTable('addresses', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  label: varchar('label', { length: 40 }).notNull(),
  recipientName: varchar('recipient_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 30 }).notNull(),
  streetAddress: text('street_address').notNull(),
  instructions: varchar('instructions', { length: 200 }).default('').notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = mysqlTable('orders', {
  id: int('id').autoincrement().primaryKey(),
  orderNumber: varchar('order_number', { length: 32 }).notNull().unique(),
  userId: int('user_id').references(() => users.id, { onDelete: 'set null' }),
  customerName: varchar('customer_name', { length: 100 }).notNull(),
  customerEmail: varchar('customer_email', { length: 120 }).default('').notNull(),
  customerPhone: varchar('customer_phone', { length: 30 }).notNull(),
  fulfillmentType: varchar('fulfillment_type', { length: 20 }).notNull(), // 'delivery' | 'pickup'
  deliveryAddress: varchar('delivery_address', { length: 240 }).default('').notNull(),
  deliveryInstructions: varchar('delivery_instructions', { length: 200 }).default('').notNull(),
  pickupTime: varchar('pickup_time', { length: 60 }).default('').notNull(),
  paymentMethod: varchar('payment_method', { length: 40 }).notNull(), // 'Cash on Delivery' | 'Pay at Store'
  status: varchar('status', { length: 32 }).default('Pending').notNull(),
  subtotalCents: int('subtotal_cents').notNull(),
  deliveryFeeCents: int('delivery_fee_cents').notNull(),
  discountCents: int('discount_cents').default(0).notNull(),
  totalCents: int('total_cents').notNull(),
  promoCode: varchar('promo_code', { length: 32 }).default('').notNull(),
  estimatedMinutes: int('estimated_minutes').default(25).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orderItems = mysqlTable('order_items', {
  id: int('id').autoincrement().primaryKey(),
  orderId: int('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: int('product_id').references(() => products.id, { onDelete: 'set null' }),
  productName: varchar('product_name', { length: 100 }).notNull(),
  productImage: mediumtext('product_image').notNull(),
  unitPriceCents: int('unit_price_cents').notNull(),
  quantity: int('quantity').notNull(),
  optionsText: varchar('options_text', { length: 500 }).default('').notNull(),
  lineTotalCents: int('line_total_cents').notNull(),
});

export const storeSettings = mysqlTable('store_settings', {
  id: int('id').autoincrement().primaryKey(),
  storeName: varchar('store_name', { length: 100 }).default('NOMZY').notNull(),
  tagline: varchar('tagline', { length: 255 }).default('Good Food. Better Moments.').notNull(),
  phone: varchar('phone', { length: 30 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  address: varchar('address', { length: 500 }).notNull(),
  latitude: varchar('latitude', { length: 32 }).notNull(),
  longitude: varchar('longitude', { length: 32 }).notNull(),
  deliveryAreas: varchar('delivery_areas', { length: 500 }).notNull(),
  deliveryFeeCents: int('delivery_fee_cents').default(200).notNull(),
  minOrderCents: int('min_order_cents').default(800).notNull(),
  estimatedDeliveryText: varchar('estimated_delivery_text', { length: 50 }).default('25–35 mins').notNull(),
  openingHoursJson: json('opening_hours_json').$type<OpeningHourDay[]>().notNull(),
  adminPasscodeHash: text('admin_passcode_hash'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  addresses: many(addresses),
  orders: many(orders),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  user: one(users, {
    fields: [addresses.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

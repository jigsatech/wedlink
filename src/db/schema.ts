import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type {
  CoupleData,
  FaqItem,
  GiftsData,
  HeroData,
  LoveStoryItem,
  PricingPlan,
  SectionConfig,
  ThemeColors,
  WeddingEvent,
} from '../types/domain.ts';

export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().default(''),
  role: text('role').notNull().default('client'), // 'admin' | 'client'
  planName: text('plan_name').notNull().default('Editorial'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const themes = pgTable('themes', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull().default('Editorial'),
  description: text('description').notNull().default(''),
  thumbnailUrl: text('thumbnail_url').notNull(),
  componentKey: text('component_key').notNull().default('ivory-editorial'),
  defaultColors: jsonb('default_colors').$type<ThemeColors>().notNull(),
  defaultFont: text('default_font').notNull().default('Cormorant Garamond'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const invitations = pgTable('invitations', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  themeId: uuid('theme_id').references(() => themes.id, { onDelete: 'set null' }),
  slug: text('slug').notNull().unique(),
  status: text('status').notNull().default('draft'), // 'draft' | 'published' | 'expired' | 'suspended'
  expiresAt: timestamp('expires_at'),
  coverImageUrl: text('cover_image_url').notNull().default(''),
  coupleData: jsonb('couple_data').$type<CoupleData>().notNull(),
  eventsData: jsonb('events_data').$type<WeddingEvent[]>().notNull(),
  loveStory: jsonb('love_story').$type<LoveStoryItem[]>().notNull(),
  giftsData: jsonb('gifts_data').$type<GiftsData>().notNull(),
  musicUrl: text('music_url').notNull().default('preset:melodi-pagi'),
  musicTitle: text('music_title').notNull().default('Melodi Pagi — Akustik Harpa'),
  whatsappTemplate: text('whatsapp_template').notNull().default(''),
  sectionConfig: jsonb('section_config').$type<SectionConfig>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const galleryImages = pgTable('gallery_images', {
  id: uuid('id').defaultRandom().primaryKey(),
  invitationId: uuid('invitation_id')
    .references(() => invitations.id, { onDelete: 'cascade' })
    .notNull(),
  imageUrl: text('image_url').notNull(),
  caption: text('caption').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const guests = pgTable('guests', {
  id: uuid('id').defaultRandom().primaryKey(),
  invitationId: uuid('invitation_id')
    .references(() => invitations.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  phone: text('phone').notNull().default(''),
  groupName: text('group_name').notNull().default('Umum'),
  isSent: boolean('is_sent').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rsvps = pgTable('rsvps', {
  id: uuid('id').defaultRandom().primaryKey(),
  invitationId: uuid('invitation_id')
    .references(() => invitations.id, { onDelete: 'cascade' })
    .notNull(),
  guestName: text('guest_name').notNull(),
  attendance: text('attendance').notNull().default('hadir'), // 'hadir' | 'tidak_hadir' | 'ragu'
  guestCount: integer('guest_count').notNull().default(1),
  message: text('message').notNull().default(''),
  isVisible: boolean('is_visible').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey().default(1),
  siteName: text('site_name').notNull().default('JIGSA TECH'),
  logoUrl: text('logo_url').notNull().default('/assets/aistudio/jigsatech_J_f0f377b0.png'),
  faviconUrl: text('favicon_url').notNull().default('/assets/aistudio/jigsatech_J_f0f377b0.png'),
  seoDescription: text('seo_description').notNull().default(''),
  whatsappCs: text('whatsapp_cs').notNull().default('6281234567890'),
  instagram: text('instagram').notNull().default('@jigsatech.id'),
  contactEmail: text('contact_email').notNull().default('halo@jigsatech.id'),
  heroData: jsonb('hero_data').$type<HeroData>().notNull(),
  pricingPlans: jsonb('pricing_plans').$type<PricingPlan[]>().notNull(),
  faqs: jsonb('faqs').$type<FaqItem[]>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: uuid('owner_id').references(() => profiles.id, { onDelete: 'set null' }),
  mimeType: text('mime_type').notNull(),
  fileName: text('file_name').notNull(),
  dataBase64: text('data_base64').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const themeFiles = pgTable('theme_files', {
  id: uuid('id').defaultRandom().primaryKey(),
  themeId: uuid('theme_id')
    .references(() => themes.id, { onDelete: 'cascade' })
    .notNull(),
  filePath: text('file_path').notNull(),
  mimeType: text('mime_type').notNull(),
  contentBase64: text('content_base64').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const profilesRelations = relations(profiles, ({ many }) => ({
  invitations: many(invitations),
}));

export const themesRelations = relations(themes, ({ many }) => ({
  invitations: many(invitations),
  files: many(themeFiles),
}));

export const themeFilesRelations = relations(themeFiles, ({ one }) => ({
  theme: one(themes, {
    fields: [themeFiles.themeId],
    references: [themes.id],
  }),
}));

export const invitationsRelations = relations(invitations, ({ one, many }) => ({
  owner: one(profiles, {
    fields: [invitations.userId],
    references: [profiles.id],
  }),
  theme: one(themes, {
    fields: [invitations.themeId],
    references: [themes.id],
  }),
  galleryImages: many(galleryImages),
  guests: many(guests),
  rsvps: many(rsvps),
}));

export const galleryImagesRelations = relations(galleryImages, ({ one }) => ({
  invitation: one(invitations, {
    fields: [galleryImages.invitationId],
    references: [invitations.id],
  }),
}));

export const guestsRelations = relations(guests, ({ one }) => ({
  invitation: one(invitations, {
    fields: [guests.invitationId],
    references: [invitations.id],
  }),
}));

export const rsvpsRelations = relations(rsvps, ({ one }) => ({
  invitation: one(invitations, {
    fields: [rsvps.invitationId],
    references: [invitations.id],
  }),
}));

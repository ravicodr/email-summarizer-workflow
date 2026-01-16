import { pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const emailSummaries = pgTable('email_summaries', {
  id: serial('id').primaryKey(),
  sender: varchar('sender', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 500 }).notNull(),
  body: text('body').notNull(),
  summary: text('summary').notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  keywords: text('keywords'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

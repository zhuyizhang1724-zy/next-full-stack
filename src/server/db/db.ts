import { drizzle } from "drizzle-orm/postgres-js";
import { drizzle as drizzleHTTP } from "drizzle-orm/neon-http";
import postgres from "postgres";
import { pgTable, serial, varchar, boolean, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable('users', {
  id: serial('user_id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
});

export const todos = pgTable('todos', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  completed: boolean('completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

 const queryClient = postgres(
    "postgres://postgres:123123@localhost:5432/image-sass"
);
export const db = drizzle(queryClient, { schema: { users, todos } });


import { pgTable, serial, varchar } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const users = pgTable("users", {
	userId: serial("user_id").primaryKey().notNull(),
	name: varchar({ length: 50 }).notNull(),
});

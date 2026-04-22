import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../../drizzle/schema";

const queryClient = postgres(
    "postgres://postgres:123123@localhost:5432/image-sass"
);

export const db = drizzle(queryClient, { schema });


import { db, users } from "@/server/db";

export async function GET() {
  const allUsers = await db.select().from(users);
  return Response.json(allUsers);
}

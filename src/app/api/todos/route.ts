import { db, todos } from "@/server/db";
import { eq } from "drizzle-orm";

export async function GET() {
  const allTodos = await db.select().from(todos).orderBy(todos.createdAt);
  return Response.json(allTodos);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { title } = body;

  if (!title || typeof title !== "string") {
    return Response.json({ error: "标题不能为空" }, { status: 400 });
  }

  const [newTodo] = await db
    .insert(todos)
    .values({ title })
    .returning();

  return Response.json(newTodo, { status: 201 });
}

import { db, todos } from "@/server/db";
import { eq } from "drizzle-orm";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { title, completed } = body;

  const updateData: { title?: string; completed?: boolean } = {};
  if (title !== undefined) updateData.title = title;
  if (completed !== undefined) updateData.completed = completed;

  const [updatedTodo] = await db
    .update(todos)
    .set(updateData)
    .where(eq(todos.id, Number(id)))
    .returning();

  if (!updatedTodo) {
    return Response.json({ error: "Todo 不存在" }, { status: 404 });
  }

  return Response.json(updatedTodo);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [deletedTodo] = await db
    .delete(todos)
    .where(eq(todos.id, Number(id)))
    .returning();

  if (!deletedTodo) {
    return Response.json({ error: "Todo 不存在" }, { status: 404 });
  }

  return Response.json({ success: true });
}

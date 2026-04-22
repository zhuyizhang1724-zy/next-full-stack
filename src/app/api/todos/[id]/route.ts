import { db, todos } from "@/server/db";
import { eq, and } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  if (!userId) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { title, completed } = body;

  const updateData: { title?: string; completed?: boolean } = {};
  if (title !== undefined) updateData.title = title;
  if (completed !== undefined) updateData.completed = completed;

  const [updatedTodo] = await db
    .update(todos)
    .set(updateData)
    .where(and(eq(todos.id, Number(id)), eq(todos.userId, userId)))
    .returning();

  if (!updatedTodo) {
    return Response.json({ error: "Todo 不存在或无权操作" }, { status: 404 });
  }

  return Response.json(updatedTodo);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  if (!userId) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const { id } = await params;

  const [deletedTodo] = await db
    .delete(todos)
    .where(and(eq(todos.id, Number(id)), eq(todos.userId, userId)))
    .returning();

  if (!deletedTodo) {
    return Response.json({ error: "Todo 不存在或无权操作" }, { status: 404 });
  }

  return Response.json({ success: true });
}

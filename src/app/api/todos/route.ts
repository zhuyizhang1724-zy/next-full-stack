import { db, todos } from "@/server/db";
import { eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export async function GET() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  if (!userId) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const userTodos = await db
    .select()
    .from(todos)
    .where(eq(todos.userId, userId))
    .orderBy(todos.createdAt);
  
  return Response.json(userTodos);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  if (!userId) {
    return Response.json({ error: "未授权访问" }, { status: 401 });
  }

  const body = await request.json();
  const { title } = body;

  if (!title || typeof title !== "string") {
    return Response.json({ error: "标题不能为空" }, { status: 400 });
  }

  const [newTodo] = await db
    .insert(todos)
    .values({ 
      title,
      userId
    })
    .returning();

  return Response.json(newTodo, { status: 201 });
}

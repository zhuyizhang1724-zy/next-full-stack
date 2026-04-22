"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export default function Home() {
  const { data: session } = useSession();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTodos = async () => {
    try {
      const res = await fetch("/api/todos");
      if (res.status === 401) {
        // 未授权，跳转到登录页
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      console.error("获取 Todo 失败:", err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const addTodo = async () => {
    if (!newTitle.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      if (res.ok) {
        setNewTitle("");
        await fetchTodos();
      }
    } catch (err) {
      console.error("添加 Todo 失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (todo: Todo) => {
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (res.ok) {
        await fetchTodos();
      }
    } catch (err) {
      console.error("更新 Todo 失败:", err);
    }
  };

  const updateTodo = async () => {
    if (!editingTodo || !editTitle.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/todos/${editingTodo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });
      if (res.ok) {
        setEditingTodo(null);
        setEditTitle("");
        await fetchTodos();
      }
    } catch (err) {
      console.error("更新 Todo 失败:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchTodos();
      }
    } catch (err) {
      console.error("删除 Todo 失败:", err);
    }
  };

  const openEditDialog = (todo: Todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* 用户导航栏 */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="flex items-center gap-3">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt="avatar"
                className="h-10 w-10 rounded-full"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                {(session?.user?.name?.[0] || "U").toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-medium">{session?.user?.name || "用户"}</p>
              <p className="text-xs text-muted-foreground">
                {session?.user?.email}
              </p>
              {(session?.user as any)?.username && (
                <p className="text-xs text-muted-foreground">
                  @{(session?.user as any)?.username}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline">
              用户 ID: {(session?.user as any)?.id || "N/A"}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
              退出登录
            </Button>
          </div>
        </div>

        {/* 标题 */}
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight">TODO 清单</h1>
          <p className="text-muted-foreground">
            使用 Next.js + Drizzle + shadcn/ui 构建的增删查改示例
          </p>
        </div>

        {/* 添加 Todo */}
        <Card>
          <CardHeader>
            <CardTitle>新增任务</CardTitle>
            <CardDescription>输入任务标题并点击添加</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="请输入任务内容..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
              />
              <Button onClick={addTodo} disabled={loading || !newTitle.trim()}>
                添加
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Todo 列表 */}
        <Card>
          <CardHeader>
            <CardTitle>任务列表</CardTitle>
            <CardDescription>
              共 {todos.length} 项任务，已完成 {todos.filter((t) => t.completed).length} 项
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {todos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                暂无任务，添加一个吧！
              </p>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo)}
                    className="h-4 w-4 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium ${
                        todo.completed
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      {todo.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(todo.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant={todo.completed ? "secondary" : "default"}>
                    {todo.completed ? "已完成" : "待办"}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(todo)}
                  >
                    编辑
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    删除
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* 编辑 Dialog */}
        <Dialog
          open={editingTodo !== null}
          onOpenChange={(open) => {
            if (!open) setEditingTodo(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>编辑任务</DialogTitle>
              <DialogDescription>
                修改任务标题后点击保存
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && updateTodo()}
                placeholder="任务标题"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingTodo(null)}>
                取消
              </Button>
              <Button onClick={updateTodo} disabled={loading}>
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

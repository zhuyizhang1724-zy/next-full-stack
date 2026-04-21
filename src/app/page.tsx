"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Home() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* 标题区域 */}
        <div className="space-y-2 text-center">
          <h1 className="text-4xl font-bold tracking-tight">shadcn/ui 组件展示</h1>
          <p className="text-muted-foreground text-lg">
            Next.js + Tailwind CSS + shadcn/ui 集成示例
          </p>
        </div>

        {/* Badge 展示 */}
        <div className="flex flex-wrap justify-center gap-2">
          <Badge>默认</Badge>
          <Badge variant="secondary">次要</Badge>
          <Badge variant="destructive">危险</Badge>
          <Badge variant="outline">描边</Badge>
        </div>

        {/* 用户卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>欢迎回来</CardTitle>
            <CardDescription>
              这是使用 shadcn/ui Card 组件构建的示例卡片
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                邮箱地址
              </label>
              <Input
                id="email"
                type="email"
                placeholder="请输入邮箱..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {subscribed && (
              <p className="text-sm text-green-600">
                订阅成功！我们会将最新资讯发送到 {email}
              </p>
            )}
          </CardContent>
          <CardFooter className="flex gap-2">
            <Button onClick={() => setSubscribed(true)} disabled={!email}>
              订阅
            </Button>
            <Button variant="outline" onClick={() => { setEmail(""); setSubscribed(false); }}>
              重置
            </Button>
          </CardFooter>
        </Card>

        {/* Dialog 弹窗示例 */}
        <div className="flex justify-center">
          <Dialog>
            <DialogTrigger render={<Button variant="secondary">打开 Dialog 弹窗</Button>} />
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认操作</DialogTitle>
                <DialogDescription>
                  这是一个 Dialog 对话框组件示例。你可以在这里放置表单、提示信息或任何内容。
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  shadcn/ui 的 Dialog 基于 Radix UI 构建，提供了完整的无障碍支持。
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline">取消</Button>
                <Button>确认</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* 按钮变体展示 */}
        <Card>
          <CardHeader>
            <CardTitle>Button 变体</CardTitle>
            <CardDescription>
              shadcn/ui 提供了多种按钮样式变体
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button>默认</Button>
            <Button variant="secondary">次要</Button>
            <Button variant="destructive">危险</Button>
            <Button variant="outline">描边</Button>
            <Button variant="ghost">幽灵</Button>
            <Button variant="link">链接</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

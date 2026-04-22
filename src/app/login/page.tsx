"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLocalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    setLoading(true);
    try {
      await signIn("credentials", {
        username: username.trim(),
        callbackUrl: "/",
      });
    } catch (error) {
      console.error("登录失败:", error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">欢迎</CardTitle>
          <CardDescription>
            登录后即可使用 TODO 清单
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 本地测试登录 */}
          <form onSubmit={handleLocalLogin} className="space-y-3">
            <Input
              placeholder="输入任意用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
            <Button type="submit" className="w-full" disabled={!username.trim() || loading}>
              {loading ? "登录中..." : "立即登录"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                或
              </span>
            </div>
          </div>

          {/* GitLab OAuth 登录 */}
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => signIn("gitlab", { callbackUrl: "/" })}
          >
            <svg
              className="mr-2 h-4 w-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.76 2.4-7.39a.42.42 0 0 1 .8 0l2.4 7.39h7.86l2.4-7.39a.42.42 0 0 1 .8 0l2.4 7.39 1.22 3.76a.84.84 0 0 1-.3.94z" />
            </svg>
            使用 GitLab 登录
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            需在 .env.local 中配置 GITLAB_CLIENT_ID 后启用 GitLab 登录
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

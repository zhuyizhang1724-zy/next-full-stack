"use client";

import { useState, useEffect } from "react";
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
  const [csrfToken, setCsrfToken] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    fetch("/api/auth/csrf")
      .then((res) => res.json())
      .then((data) => setCsrfToken(data.csrfToken))
      .catch((err) => console.error("获取 CSRF token 失败:", err));
  }, []);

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
          <form
            method="post"
            action="/api/auth/custom-login"
            className="space-y-3"
          >
            <input type="hidden" name="csrfToken" value={csrfToken} />
            <input type="hidden" name="callbackUrl" value="/" />
            <Input
              name="username"
              placeholder="输入任意用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <Button type="submit" className="w-full" disabled={!username.trim()}>
              立即登录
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
          <form method="post" action="/api/auth/signin/gitlab">
            <input type="hidden" name="csrfToken" value={csrfToken} />
            <input type="hidden" name="callbackUrl" value="/" />
            <Button type="submit" variant="outline" className="w-full">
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
          </form>

          <p className="text-xs text-muted-foreground text-center">
            需在 .env.local 中配置 GITLAB_CLIENT_ID 后启用 GitLab 登录
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

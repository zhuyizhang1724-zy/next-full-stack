import type { NextApiRequest, NextApiResponse } from "next";
import { encode } from "next-auth/jwt";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  // 解析表单数据
  let body = "";
  if (typeof req.body === "string") {
    body = req.body;
  } else if (Buffer.isBuffer(req.body)) {
    body = req.body.toString("utf-8");
  } else if (req.body && typeof req.body === "object") {
    // 已被解析为对象（Next.js 旧版本或配置了 bodyParser）
    body = new URLSearchParams(req.body as Record<string, string>).toString();
  }

  // 如果 body 为空，尝试从流中读取
  if (!body) {
    body = await new Promise<string>((resolve) => {
      const chunks: Buffer[] = [];
      req.on("data", (chunk: Buffer) => chunks.push(chunk));
      req.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
      req.on("error", () => resolve(""));
      // 5 秒超时防止挂起
      setTimeout(() => resolve(""), 5000);
    });
  }

  const params = new URLSearchParams(body);
  const username = params.get("username")?.trim();

  if (!username) {
    res.redirect(302, "/login?error=missing_username");
    return;
  }

  // 创建 JWT session token（兼容 next-auth 格式）
  const token = await encode({
    token: {
      name: username,
      email: `${username}@local.dev`,
      sub: "local-1",
      iat: Date.now() / 1000,
    },
    secret: process.env.NEXTAUTH_SECRET!,
    maxAge: 30 * 24 * 60 * 60, // 30 天
  });

  // 设置 session cookie
  const isSecure = req.headers["x-forwarded-proto"] === "https";
  const cookieName = isSecure
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token";

  res.setHeader("Set-Cookie", [
    `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`,
  ]);

  // 重定向到首页
  const callbackUrl = params.get("callbackUrl") || "/";
  res.redirect(302, callbackUrl);
  return;
}

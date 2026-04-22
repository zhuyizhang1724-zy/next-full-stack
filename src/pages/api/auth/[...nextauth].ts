import type { NextApiRequest, NextApiResponse } from "next";
import NextAuth, { type AuthOptions } from "next-auth";
import GitLabProvider from "next-auth/providers/gitlab";
import CredentialsProvider from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/server/db/db";
import * as schema from "@/server/db";
import { eq } from "drizzle-orm";

const useGitLab =
  process.env.GITLAB_CLIENT_ID &&
  !process.env.GITLAB_CLIENT_ID.includes("your_");

export const authOptions: AuthOptions = {
  adapter: DrizzleAdapter(db),
  providers: [
    // 本地测试登录：输入任意用户名即可登录
    CredentialsProvider({
      name: "本地测试",
      credentials: {
        username: { label: "用户名", type: "text" },
      },
      async authorize(credentials) {
        const username = credentials?.username?.trim();
        if (username) {
          const userId = `local-${username}`;
          const email = `${username}@local.dev`;
          
          try {
            // 检查用户是否存在，不存在则创建
            const existingUser = await db
              .select()
              .from(schema.users)
              .where(eq(schema.users.id, userId))
              .limit(1);
            
            if (existingUser.length === 0) {
              // 创建新用户
              await db.insert(schema.users).values({
                id: userId,
                name: username,
                email: email,
              });
            }
          } catch (error) {
            console.error("保存用户到数据库失败:", error);
            // 即使保存失败也允许登录（用户可能已存在）
          }
          
          return {
            id: userId,
            name: username,
            email: email,
            image: null,
          };
        }
        return null;
      },
    }),
    // GitLab OAuth（需配置真实 Client ID / Secret 后启用）
    ...(useGitLab
      ? [
          GitLabProvider({
            clientId: process.env.GITLAB_CLIENT_ID!,
            clientSecret: process.env.GITLAB_CLIENT_SECRET!,
          }),
        ]
      : []),
  ],
  pages: {
    signIn: "/login",
  },
  // 使用 JWT 策略（与 custom-login 兼容）
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60, // 30 天
  },
  callbacks: {
    async jwt({ token, account, profile, user }: any) {
      if (account) {
        token.accessToken = account.access_token;
      }
      if (profile) {
        token.username = (profile as any).username;
      }
      if (user) {
        token.name = user.name;
        token.email = user.email;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token, user }: any) {
      // 确保 session 和 session.user 存在
      if (!session.user) {
        session.user = {};
      }
      
      if (token.id) {
        session.user.id = token.id;
      }
      if (token.username) {
        (session.user as any).username = token.username;
      }
      if (token.name) {
        session.user.name = token.name;
      }
      if (token.email) {
        session.user.email = token.email;
      }
      
      return session;
    },
  },
};

async function parseBody(req: NextApiRequest): Promise<Record<string, string>> {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        const params = new URLSearchParams(data);
        const result: Record<string, string> = {};
        params.forEach((value, key) => {
          result[key] = value;
        });
        resolve(result);
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

export default async function authHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Next.js 13+ Pages Router 默认不解析请求体，NextAuth v4 依赖 req.body
  if (!req.body && req.method === "POST") {
    req.body = await parseBody(req);
  }
  return NextAuth(req, res, authOptions);
}

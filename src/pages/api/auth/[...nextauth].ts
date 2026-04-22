import type { NextApiRequest, NextApiResponse } from "next";
import NextAuth from "next-auth";
import GitLabProvider from "next-auth/providers/gitlab";
import CredentialsProvider from "next-auth/providers/credentials";

const useGitLab =
  process.env.GITLAB_CLIENT_ID &&
  !process.env.GITLAB_CLIENT_ID.includes("your_");

export const authOptions = {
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
          return {
            id: "local-1",
            name: username,
            email: `${username}@local.dev`,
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
      }
      return token;
    },
    async session({ session, token }: any) {
      (session as any).accessToken = token.accessToken;
      if (token.name) {
        (session as any).user.name = token.name;
      }
      if (token.username) {
        (session as any).user.username = token.username;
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

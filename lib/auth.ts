import { NextAuthOptions } from "next-auth";
import CredentialsProviderModule from "next-auth/providers/credentials";
import GoogleProviderModule from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import prisma from "./prisma";
import { Role } from "@prisma/client";
import {
  getUserSecurityState,
  verifyAndConsumeTwoFactorToken,
} from "./twoFactorStore";

function resolveProvider<T>(mod: unknown): T {
  let cur: unknown = mod;
  for (let i = 0; i < 3; i++) {
    if (typeof cur === "function") return cur as T;
    if (cur && typeof cur === "object" && "default" in cur) {
      cur = (cur as { default: unknown }).default;
    } else {
      break;
    }
  }
  return cur as T;
}

const CredentialsProvider = resolveProvider<typeof CredentialsProviderModule>(
  CredentialsProviderModule,
);
const GoogleProvider = resolveProvider<typeof GoogleProviderModule>(
  GoogleProviderModule,
);

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days session lifetime
    updateAge: 24 * 60 * 60, // automatically refresh session token every 24 hours
  },
  jwt: {
    maxAge: 7 * 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-next-auth.session-token"
          : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "ncasn2019@gmail.com",
        },
        password: { label: "Password", type: "password" },
        twoFactorCode: { label: "2FA Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("দয়া করে ইমেইল এবং পাসওয়ার্ড প্রদান করুন");
        }

        const rawIdentifier = credentials.email.trim();
        let email = rawIdentifier.toLowerCase();
        const password = credentials.password;
        const twoFactorCode = String(
          (credentials as Record<string, unknown>).twoFactorCode || "",
        ).trim();

        // Resolve Student ID (STU-...) or Phone Number to User email
        if (!email.includes("@")) {
          try {
            if (email.startsWith("stu-")) {
              const stu = await prisma.schoolStudent.findUnique({
                where: { studentId: rawIdentifier.toUpperCase() },
              });
              if (stu?.userId) {
                const u = await prisma.user.findUnique({ where: { id: stu.userId } });
                if (u?.email) email = u.email.toLowerCase();
              } else if (stu) {
                email = `${stu.studentId.toLowerCase()}@student.ncasn.com`;
              }
            } else {
              const uByPhone = await prisma.user.findFirst({
                where: { phone: rawIdentifier },
              });
              if (uByPhone?.email) email = uByPhone.email.toLowerCase();
            }
          } catch {}
        }

        // 1. Check Master Admin Credentials strictly from Environment Variables
        const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
          .toLowerCase()
          .trim();
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (
          adminPassword &&
          email === adminEmail &&
          password === adminPassword
        ) {
          const adminSec = await getUserSecurityState(adminEmail);
          if (adminSec.twoFactorEnabled) {
            const otpValid = await verifyAndConsumeTwoFactorToken(
              adminEmail,
              twoFactorCode,
            );
            if (!otpValid) {
              throw new Error("২FA ভেরিফিকেশন কোড ভুল অথবা মেয়াদ শেষ হয়েছে");
            }
          }

          let adminImage: string | null = null;
          try {
            const dbAdmin = await prisma.user.findUnique({
              where: { email: adminEmail },
            });
            if (dbAdmin?.image) adminImage = dbAdmin.image;
          } catch {}

          return {
            id: "admin-master-id",
            name: "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন (Admin)",
            email: adminEmail,
            role: "ADMIN" as Role,
            classGrade: null,
            rollNumber: null,
            phone: "01723464173",
            image: adminImage,
          };
        }

        // 2. Query Database for Registered Users
        try {
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user) {
            throw new Error("এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি");
          }

          const userSec = await getUserSecurityState(email);
          if (!userSec.isActive) {
            throw new Error(
              "আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন",
            );
          }

          const isValid = await bcrypt.compare(password, user.password);
          if (!isValid) {
            throw new Error("ভুল পাসওয়ার্ড! আবার চেষ্টা করুন");
          }

          if (userSec.twoFactorEnabled) {
            const otpValid = await verifyAndConsumeTwoFactorToken(
              email,
              twoFactorCode,
            );
            if (!otpValid) {
              throw new Error("২FA ভেরিফিকেশন কোড ভুল অথবা মেয়াদ শেষ হয়েছে");
            }
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            classGrade: user.classGrade,
            rollNumber: user.rollNumber,
            phone: user.phone,
            image: user.image,
          };
        } catch (error: any) {
          console.error("Auth error:", error);
          throw new Error(error.message || "অথেনটিকেশন সমস্যা হয়েছে");
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const email = user?.email?.trim().toLowerCase();
      if (!email) return false;

      const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
        .toLowerCase()
        .trim();
      if (email === adminEmail) return true;

      try {
        const userSec = await getUserSecurityState(email);
        if (!userSec.isActive) {
          return "/login?error=AccountSuspended";
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (!existing) {
          let intendedRole: Role = Role.STUDENT;
          try {
            const cookieStore = await cookies();
            if (cookieStore.get("sn_oauth_role")?.value === "TEACHER") {
              intendedRole = Role.TEACHER;
            }
          } catch {}

          const randomPasswordHash = await bcrypt.hash(crypto.randomUUID(), 10);
          await prisma.user.create({
            data: {
              name: user.name?.trim() || email.split("@")[0],
              email,
              password: randomPasswordHash,
              image: user.image || null,
              role: intendedRole,
              classGrade: intendedRole === Role.TEACHER ? null : 7,
              rollNumber: null,
            },
          });
        } else if (!existing.image && user.image) {
          await prisma.user.update({
            where: { id: existing.id },
            data: { image: user.image },
          });
        }
        return true;
      } catch (err) {
        console.error("Google signIn error:", err);
        return false;
      }
    },
    async jwt({ token, user, account, trigger, session }) {
      if (account?.provider === "google" && user?.email) {
        const email = user.email.trim().toLowerCase();
        const adminEmail = (process.env.ADMIN_EMAIL || "ncasn2019@gmail.com")
          .toLowerCase()
          .trim();
        if (email === adminEmail) {
          token.id = "admin-master-id";
          token.name = "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন (Admin)";
          token.role = "ADMIN" as Role;
          token.classGrade = null;
          token.rollNumber = null;
          token.phone = "01723464173";
          if (user.image) token.picture = user.image;
          return token;
        }
        try {
          const dbUser = await prisma.user.findUnique({ where: { email } });
          if (dbUser) {
            token.id = dbUser.id;
            token.name = dbUser.name;
            token.role = dbUser.role;
            token.classGrade = dbUser.classGrade;
            token.rollNumber = dbUser.rollNumber;
            token.phone = dbUser.phone;
            token.picture = dbUser.image || user.image || undefined;
            return token;
          }
        } catch {}
      }
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.classGrade = user.classGrade;
        token.rollNumber = user.rollNumber;
        token.phone = (user as any).phone;
        token.picture = (user as any).image;
      }
      if (trigger === "update" && session?.user) {
        if (session.user.image) token.picture = session.user.image;
        if (session.user.name) token.name = session.user.name;
        if (session.user.phone !== undefined) token.phone = session.user.phone;
        if (session.user.classGrade !== undefined)
          token.classGrade = session.user.classGrade;
        if (session.user.rollNumber !== undefined)
          token.rollNumber = session.user.rollNumber;
      }
      if (!user && token.id && token.id !== "admin-master-id") {
        try {
          const fresh = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true },
          });
          if (fresh?.role) {
            token.role = fresh.role;
          }
        } catch {}
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.classGrade = token.classGrade as number | null;
        session.user.rollNumber = token.rollNumber as number | null;
        session.user.phone = token.phone as string | null;
        if (token.picture) {
          session.user.image = token.picture as string;
        }
      }
      return session;
    },
  },
};

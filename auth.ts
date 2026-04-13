import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/db/mongoClient";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (user) {
        session.user.id = user.id;
        session.user.role = (user.role as "user" | "admin") ?? "user";

        // Fetch fresh user data from our User model
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: user.email }).lean();
          if (dbUser) {
            session.user.username = dbUser.username;
            session.user.xp = dbUser.xp;
            session.user.level = dbUser.level;
            session.user.streak = dbUser.streak;
          }
        } catch {
          // Silently fail — session still works without gamification data
        }
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // When a new user signs up via OAuth, sync to our User model
      try {
        await connectDB();
        if (!user.email) return;
        const existing = await User.findOne({ email: user.email });
        if (!existing) {
          await User.create({
            name: user.name ?? "User",
            email: user.email,
            image: user.image ?? undefined,
          });
        }
      } catch {
        // User model sync failure shouldn't break auth
      }
    },
  },
  pages: {
    signIn: "/signin",
  },
  session: { strategy: "database" },
});

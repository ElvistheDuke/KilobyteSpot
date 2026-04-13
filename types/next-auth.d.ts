import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: "user" | "admin";
      username?: string;
      xp?: number;
      level?: number;
      streak?: number;
    };
  }

  interface User {
    role?: "user" | "admin";
    username?: string;
    xp?: number;
    level?: number;
    streak?: number;
  }
}

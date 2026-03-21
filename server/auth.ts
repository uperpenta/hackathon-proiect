import { betterAuth } from "better-auth";
import { Pool } from "pg";

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const authUrl = process.env.BETTER_AUTH_URL || "http://localhost:3001";
const databaseUrl =
  process.env.DATABASE_URL ||
  `postgres://hack:${process.env.POSTGRES_PASSWORD || "hack123"}@localhost:5432/hackathon`;

const socialProviders =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account" as const,
        },
      }
    : {};

export const auth = betterAuth({
  baseURL: authUrl,
  trustedOrigins: [clientUrl],
  database: new Pool({
    connectionString: databaseUrl,
  }),
  socialProviders,
});

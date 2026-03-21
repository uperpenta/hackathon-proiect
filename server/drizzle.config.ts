import { config } from "dotenv";
config({ path: "../.env" });
console.log("DB URL:", process.env.DATABASE_URL);
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});

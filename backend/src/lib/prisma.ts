import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { env } from "../config/env";

if (!env.DATABASE_URL) throw new Error("database url not found");
const prismaConfig = {
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
};

export const prisma = new PrismaClient(prismaConfig);

import { app } from "electron";
import path from "node:path";
import fs from "node:fs";
import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";

let prisma: PrismaClient;

export function getDbPath(): string {
  const userDataPath = app.getPath("userData");
  const dbDir = path.join(userDataPath, "data");
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  return path.join(dbDir, "eduplanner.db");
}

export function getPrisma(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: `file:${getDbPath()}`,
        },
      },
    });
  }
  return prisma;
}

export async function initDatabase(): Promise<void> {
  const dbPath = getDbPath();
  // Prisma's schema engine may fail to create a missing SQLite file.
  // Append mode creates it on first launch and never truncates existing data.
  fs.closeSync(fs.openSync(dbPath, "a", 0o600));

  // Run migrations
  try {
    const schemaPath = path.join(
      app.isPackaged
        ? path.join(process.resourcesPath, "prisma")
        : path.join(__dirname, "../prisma"),
      "schema.prisma"
    );

    const migrationsPath = path.join(
      app.isPackaged
        ? path.join(process.resourcesPath, "prisma")
        : path.join(__dirname, "../prisma"),
      "migrations"
    );

    // For development, use prisma migrate deploy
    // For production, use prisma db push since migrations may not be available
    if (fs.existsSync(migrationsPath)) {
      execSync(
        `npx prisma migrate deploy --schema="${schemaPath}"`,
        {
          env: {
            ...process.env,
            DATABASE_URL: `file:${dbPath}`,
          },
        }
      );
    } else {
      // Production: push schema directly
      execSync(
        `npx prisma db push --schema="${schemaPath}" --skip-generate`,
        {
          env: {
            ...process.env,
            DATABASE_URL: `file:${dbPath}`,
          },
        }
      );
    }
  } catch (error) {
    console.error("Migration error:", error);
    // If migration fails, try db push as fallback
    try {
      const schemaPath = path.join(
        app.isPackaged
          ? path.join(process.resourcesPath, "prisma")
          : path.join(__dirname, "../prisma"),
        "schema.prisma"
      );
      execSync(
        `npx prisma db push --schema="${schemaPath}" --skip-generate --accept-data-loss`,
        {
          env: {
            ...process.env,
            DATABASE_URL: `file:${dbPath}`,
          },
        }
      );
    } catch (e) {
      console.error("DB push fallback also failed:", e);
    }
  }

  // Create default user if new database
  const db = getPrisma();
  const userCount = await db.user.count();
  if (userCount === 0) {
    await db.user.create({
      data: {
        name: "Teacher",
        locale: "en",
      },
    });
  }
}

export async function getDefaultUser() {
  const db = getPrisma();
  const user = await db.user.findFirst();
  return user;
}

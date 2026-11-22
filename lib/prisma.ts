import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

function getLiveDatabaseUrl(): string {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf-8');
      const match = content.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (match && match[1]?.trim()) {
        const url = match[1].trim();
        process.env.DATABASE_URL = url;
        return url;
      }
    }
  } catch {}
  return process.env.DATABASE_URL || '';
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  lastDbUrl: string | undefined;
};

const currentDbUrl = getLiveDatabaseUrl();

function createPrismaClient(url?: string): PrismaClient {
  return new PrismaClient({
    datasources: url ? { db: { url } } : undefined,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

// If DB URL in .env changed while server is running, disconnect old client & re-instantiate immediately
if (globalForPrisma.prisma && globalForPrisma.lastDbUrl && globalForPrisma.lastDbUrl !== currentDbUrl) {
  try {
    globalForPrisma.prisma.$disconnect().catch(() => {});
  } catch {}
  globalForPrisma.prisma = undefined;
}

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient(currentDbUrl || undefined);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
  globalForPrisma.lastDbUrl = currentDbUrl;
}

export default prisma;



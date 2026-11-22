import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import prisma from "@/lib/prisma";
import { uploadToCloudinary } from "@/lib/cloudinary";
import fs from "fs";
import path from "path";

const OLD_DATABASE_URL =
  "postgresql://neondb_owner:npg_bpLWPRC2xN5a@ep-noisy-hill-bef825cc-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

// Paired classes map: Class 9 ↔ 10, Class 11 ↔ 12
const PAIRED_CLASSES: Record<number, number> = {
  9: 10,
  10: 9,
  11: 12,
  12: 11,
};

export async function GET(request: Request) {
  return handleMigration(request);
}

export async function POST(request: Request) {
  return handleMigration(request);
}

async function handleMigration(request: Request) {
  const oldPrisma = new PrismaClient({
    datasources: {
      db: {
        url: OLD_DATABASE_URL,
      },
    },
  });

  const migrated: any[] = [];
  const errors: any[] = [];

  try {
    // 1. Fetch subjects with cover images from old database
    let oldSubjects: any[] = [];
    try {
      oldSubjects = await oldPrisma.classSubject.findMany({
        where: {
          coverImage: {
            not: null,
          },
        },
      });
    } catch (dbErr: any) {
      console.warn("Could not query old DB directly:", dbErr?.message);
    }

    // 2. Also check data/subjects.json as secondary source
    const subjectsJsonPath = path.join(process.cwd(), "data", "subjects.json");
    let localSubjects: any[] = [];
    if (fs.existsSync(subjectsJsonPath)) {
      try {
        const raw = fs.readFileSync(subjectsJsonPath, "utf-8");
        localSubjects = JSON.parse(raw);
      } catch (err) {
        console.warn("Could not read local data/subjects.json:", err);
      }
    }

    // Merge candidates (prioritize old DB, fallback to local subjects.json)
    const candidateMap = new Map<string, { id?: string; code?: string; name: string; classGrade: number; coverImage: string }>();

    oldSubjects.forEach((sub) => {
      if (sub.coverImage && sub.coverImage.trim().length > 0) {
        const key = `${sub.classGrade}_${sub.name}`;
        candidateMap.set(key, {
          id: sub.id,
          code: sub.code,
          name: sub.name,
          classGrade: sub.classGrade,
          coverImage: sub.coverImage,
        });
      }
    });

    localSubjects.forEach((sub) => {
      if (sub.coverImage && sub.coverImage.trim().length > 0) {
        const key = `${sub.classGrade}_${sub.name}`;
        if (!candidateMap.has(key)) {
          candidateMap.set(key, {
            id: sub.id,
            code: sub.code,
            name: sub.name,
            classGrade: sub.classGrade,
            coverImage: sub.coverImage,
          });
        }
      }
    });

    // 3. For each candidate with an old Cloudinary / external cover image, re-upload to current Cloudinary
    for (const [key, item] of candidateMap.entries()) {
      const oldUrl = item.coverImage;

      // Check if it's already on new Cloudinary ('taztor2v')
      if (oldUrl.includes("taztor2v")) {
        continue;
      }

      // Check if it's from old Cloudinary ('ssg0zi2k') or external image
      try {
        const publicIdPrefix = `nctb-c${item.classGrade}-${(item.code || item.name).slice(0, 20)}`;
        const newUrl = await uploadToCloudinary(
          oldUrl,
          "shikkha_nova/subject_covers",
          publicIdPrefix
        );

        if (newUrl) {
          // Update in Current Database
          const updateResult = await prisma.classSubject.updateMany({
            where: {
              classGrade: item.classGrade,
              name: item.name,
            },
            data: {
              coverImage: newUrl,
            },
          });

          // Also auto-sync paired class if applicable (9 ↔ 10, 11 ↔ 12)
          const pairedClass = PAIRED_CLASSES[item.classGrade];
          if (pairedClass) {
            await prisma.classSubject.updateMany({
              where: {
                classGrade: pairedClass,
                name: item.name,
              },
              data: {
                coverImage: newUrl,
              },
            });
          }

          // Update local data/subjects.json entry
          const matchLocal = localSubjects.find(
            (s) => s.classGrade === item.classGrade && s.name === item.name
          );
          if (matchLocal) {
            matchLocal.coverImage = newUrl;
          }
          if (pairedClass) {
            const matchPaired = localSubjects.find(
              (s) => s.classGrade === pairedClass && s.name === item.name
            );
            if (matchPaired) {
              matchPaired.coverImage = newUrl;
            }
          }

          migrated.push({
            name: item.name,
            classGrade: item.classGrade,
            pairedClass,
            oldUrl,
            newUrl,
            updatedCount: updateResult.count,
          });
        }
      } catch (uploadErr: any) {
        errors.push({
          subject: item.name,
          classGrade: item.classGrade,
          error: uploadErr?.message || String(uploadErr),
        });
      }
    }

    // 4. Save updated data/subjects.json back to disk
    if (migrated.length > 0 && localSubjects.length > 0) {
      try {
        fs.writeFileSync(subjectsJsonPath, JSON.stringify(localSubjects, null, 2), "utf-8");
      } catch (writeErr) {
        console.warn("Could not write updated data/subjects.json:", writeErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: `মোট ${migrated.length}টি বিষয়ের কভার ইমেজ সফলভাবে নতুন Cloudinary (taztor2v) এবং নতুন ডেটাবেসে মাইগ্রেট করা হয়েছে।`,
      migratedCount: migrated.length,
      migrated,
      errors,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Migration failed",
        errors,
      },
      { status: 500 }
    );
  } finally {
    await oldPrisma.$disconnect().catch(() => {});
  }
}

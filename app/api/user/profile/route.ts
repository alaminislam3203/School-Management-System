import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getStudentProfile, saveStudentProfile } from "@/lib/studentProfiles";
import { getDbSetting, setDbSetting } from "@/lib/dbSettings";
import {
  getTeacherInstitution,
  saveTeacherInstitution,
} from "@/lib/teacherStorage";
import { sendBrandEmail } from "@/lib/templates/brandEmailLayout";
import {
  passwordChangedTemplate,
  profileUpdatedTemplate,
} from "@/lib/templates/shikkhaEmailTemplates";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "অননুমোদিত" }, { status: 401 });
    }

    if (session.user.id === "admin-master-id") {
      let adminImage = session.user.image || null;
      try {
        const dbAdmin = await prisma.user.findUnique({
          where: { email: session.user.email || "ncasn2019@gmail.com" },
        });
        if (dbAdmin?.image) {
          adminImage = dbAdmin.image;
        }
      } catch (err) {
        console.error("Error fetching admin DB record:", err);
      }

      return NextResponse.json({
        user: {
          id: "admin-master-id",
          name: session.user.name,
          email: session.user.email,
          role: "ADMIN",
          phone: session.user.phone || "01723464173",
          classGrade: null,
          rollNumber: null,
          image: adminImage,
        },
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 404 },
      );
    }

    const prof = getStudentProfile(
      user.classGrade || 7,
      user.rollNumber || 1,
      user.email,
    );
    let institutionName = "";
    let designation = "";
    if (user.role === "TEACHER" || user.role === "ADMIN") {
      try {
        const tp = await getDbSetting<{
          institutionName?: string;
          designation?: string;
        }>(`teacher_profile_${user.id}`, {});
        institutionName = tp?.institutionName || "";
        designation = tp?.designation || "";
        if (!institutionName) {
          const inst = await getTeacherInstitution(user.id);
          if (inst?.institutionName) institutionName = inst.institutionName;
        }
      } catch {}
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        classGrade: user.classGrade,
        rollNumber: user.rollNumber,
        fatherName: prof.fatherName,
        motherName: prof.motherName,
        schoolName: prof.schoolName,
        dateOfBirth: prof.dateOfBirth,
        religion: prof.religion || "ইসলাম",
        fourthSubject: prof.fourthSubject || null,
        institutionName,
        designation,
        image: (user as any).image || null,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "অননুমোদিত" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      phone,
      classGrade,
      rollNumber,
      currentPassword,
      newPassword,
      fatherName,
      motherName,
      schoolName,
      dateOfBirth,
      religion,
      fourthSubject,
      institutionName,
      designation,
    } = body;

    if (session.user.id === "admin-master-id") {
      try {
        await prisma.user.upsert({
          where: { email: session.user.email || "ncasn2019@gmail.com" },
          update: {
            name: name || undefined,
            phone: phone || undefined,
            image: body.image || undefined,
          },
          create: {
            name: name || session.user.name || "নীলফামারী ক্যাডেট একাডেমি অ্যাডমিন",
            email: session.user.email || "ncasn2019@gmail.com",
            password: "master_admin_placeholder",
            role: "ADMIN",
            phone: phone || "01723464173",
            image: body.image || null,
          },
        });
      } catch (adminSaveErr) {
        console.error("Error saving admin details in DB:", adminSaveErr);
      }
      return NextResponse.json({
        message: "মাস্টার অ্যাডমিন তথ্য সফলভাবে সংরক্ষিত হয়েছে",
      });
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (classGrade !== undefined)
      updateData.classGrade = classGrade ? parseInt(classGrade) : null;
    if (rollNumber !== undefined)
      updateData.rollNumber = rollNumber ? parseInt(rollNumber) : null;
    if (body.image) updateData.image = body.image;

    const clsNum = classGrade
      ? parseInt(classGrade)
      : (session.user as any)?.classGrade || 7;
    const rollNum = rollNumber
      ? parseInt(rollNumber)
      : (session.user as any)?.rollNumber || 1;
    if (
      fatherName !== undefined ||
      motherName !== undefined ||
      schoolName !== undefined ||
      dateOfBirth !== undefined ||
      religion !== undefined ||
      fourthSubject !== undefined
    ) {
      saveStudentProfile(
        clsNum,
        rollNum,
        {
          fatherName,
          motherName,
          schoolName,
          dateOfBirth,
          religion,
          fourthSubject,
        },
        session.user.email || undefined,
      );
    }

    if (institutionName !== undefined || designation !== undefined) {
      try {
        const key = `teacher_profile_${session.user.id}`;
        const existingTp = await getDbSetting<{
          institutionName?: string;
          designation?: string;
        }>(key, {});
        const nextInstName =
          institutionName !== undefined
            ? String(institutionName).trim()
            : existingTp?.institutionName || "";
        const nextDesig =
          designation !== undefined
            ? String(designation).trim()
            : existingTp?.designation || "";
        await setDbSetting(key, {
          institutionName: nextInstName,
          designation: nextDesig,
        });
        if (nextInstName) {
          const existingInst = await getTeacherInstitution(session.user.id);
          if (existingInst) {
            await saveTeacherInstitution({
              ...existingInst,
              teacherName: name || existingInst.teacherName,
              phone: phone !== undefined ? phone : existingInst.phone,
              institutionName: nextInstName,
            });
          }
        }
      } catch (err) {
        console.error("Error saving teacher profile extras:", err);
      }
    }

    // Handle Password Change if requested
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "বর্তমান পাসওয়ার্ড প্রদান করুন" },
          { status: 400 },
        );
      }

      const existingUser = await prisma.user.findUnique({
        where: { id: session.user.id },
      });

      if (!existingUser) {
        return NextResponse.json(
          { error: "ব্যবহারকারী পাওয়া যায়নি" },
          { status: 404 },
        );
      }

      const isMatch = await bcrypt.compare(
        currentPassword,
        existingUser.password,
      );
      if (!isMatch) {
        return NextResponse.json(
          { error: "বর্তমান পাসওয়ার্ডটি সঠিক নয়" },
          { status: 400 },
        );
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        classGrade: true,
        rollNumber: true,
        image: true,
      },
    });

    // Send update email notification (non-blocking)
    if (updated?.email) {
      if (newPassword) {
        sendBrandEmail({
          to: updated.email,
          subject: "আপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন হয়েছে",
          text: `প্রিয় ${updated.name},\n\nআপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।`,
          buildHtml: (useCid) =>
            passwordChangedTemplate({
              name: updated.name,
              email: updated.email,
              method: "change",
              useCid,
            }),
        }).catch(() => {});
      } else {
        const changedFields: string[] = [];
        if (name) changedFields.push("নাম");
        if (phone !== undefined) changedFields.push("মোবাইল নম্বর");
        if (classGrade !== undefined) changedFields.push("শ্রেণি");
        if (rollNumber !== undefined) changedFields.push("রোল নম্বর");
        if (body.image) changedFields.push("প্রোফাইল ছবি");
        if (schoolName !== undefined) changedFields.push("প্রতিষ্ঠান");

        sendBrandEmail({
          to: updated.email,
          subject: "আপনার নীলফামারী ক্যাডেট একাডেমি প্রোফাইল তথ্য আপডেট হয়েছে",
          text: `প্রিয় ${updated.name},\n\nআপনার নীলফামারী ক্যাডেট একাডেমি অ্যাকাউন্টের প্রোফাইল তথ্য সফলভাবে হালনাগাদ করা হয়েছে।`,
          buildHtml: (useCid) =>
            profileUpdatedTemplate({
              name: updated.name,
              email: updated.email,
              updatedFields: changedFields,
              useCid,
            }),
        }).catch(() => {});
      }
    }

    return NextResponse.json({
      message: "প্রোফাইল সফলভাবে আপডেট হয়েছে",
      user: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

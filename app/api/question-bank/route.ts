import { NextResponse } from "next/server";
import {
  DEFAULT_QUESTION_BANK_CARDS,
  getQuestionBankSets,
  type QuestionBankCardItem,
} from "@/lib/questionBankStore";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.trim();
    const institution = searchParams.get("institution")?.trim();

    const sets = await getQuestionBankSets();

    // Merge default cards with any newly uploaded institutions so cards always appear
    const cardMap = new Map<string, QuestionBankCardItem>();
    for (const c of DEFAULT_QUESTION_BANK_CARDS) {
      cardMap.set(`${c.category}::${c.institution}`, c);
    }
    for (const s of sets) {
      const k = `${s.category}::${s.institution}`;
      if (!cardMap.has(k)) {
        cardMap.set(k, {
          id: `card-${s.category}-${s.institution}`,
          category: s.category,
          institution: s.institution,
        });
      }
    }

    let filteredSets = sets;
    if (category) {
      filteredSets = filteredSets.filter((s) => s.category === category);
    }
    if (institution) {
      filteredSets = filteredSets.filter(
        (s) => s.institution.toLowerCase() === institution.toLowerCase()
      );
    }

    return NextResponse.json({
      success: true,
      cards: Array.from(cardMap.values()),
      sets: filteredSets,
    });
  } catch (err) {
    console.error("[/api/question-bank GET] error:", err);
    return NextResponse.json(
      { error: "প্রশ্নব্যাংক লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { generateToolAiText } from "@/lib/aiEngine";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export type AiToolKind =
  | "math-solver"
  | "grammar-checker"
  | "mcq-generator"
  | "pdf-translator"
  | "career-guide"
  | "study-assistant"
  | "assignment-helper";

const TOOL_SYSTEM_PROMPTS: Record<AiToolKind, string> = {
  "math-solver":
    "You are an expert Bangladeshi math teacher (NCTB Class 4-12 & Admission). Solve the given math problem step-by-step in clear Bengali (with clean math notation). Always show: ১. প্রদত্ত তথ্য, ২. সূত্র, ৩. ধাপে ধাপে সমাধান, ৪. চূড়ান্ত উত্তর।",
  "grammar-checker":
    "You are an expert English and Bengali grammar teacher. Check the given text for grammar, spelling, punctuation, and sentence structure errors. Output: 1) Corrected Version, 2) List of Mistakes & Explanations (in clear Bengali/English), 3) Improvement Tips.",
  "mcq-generator":
    "You are an expert Bangladeshi exam question setter (NCTB & Board standard). Generate high-quality 4-option MCQs based on the user's topic/class/count. Return ONLY valid JSON array with objects: [{\"question\": string, \"options\": [string, string, string, string], \"correctIndex\": number, \"explanation\": string}]. Do not wrap in markdown code fences if possible, or keep JSON clean.",
  "pdf-translator":
    "You are a professional academic translator fluent in Bengali and English. Accurately translate the provided text into the target language while preserving academic terminology, formatting, and natural flow.",
  "career-guide":
    "You are an experienced Bangladeshi education & career counselor. Based on the student's academic group (Science/Arts/Commerce), class, and interests, provide a practical, realistic roadmap covering: ১. উপযুক্ত বিশ্ববিদ্যালয় ও সাবজেক্ট (বাংলাদেশ ও আন্তর্জাতিক), ২. ভর্তি প্রস্তুতির দিকনির্দেশনা, ৩. প্রয়োজনীয় দক্ষতা (Skills), ৪. ভবিষ্যৎ ক্যারিয়ার সুযোগ। Answer in structured Bengali.",
  "study-assistant":
    "You are a friendly, expert Bangladeshi tutor (Nilphamari Cadet Academy AI Study Assistant). Explain the requested topic/chapter clearly in Bengali with real-life examples, key points, formulas (if any), and quick revision tips.",
  "assignment-helper":
    "You are an academic writing mentor. Create a well-structured assignment outline & draft in the requested language (Bengali or English) with: Title, Introduction (ভূমিকা), Main Sections with bullet points (মূল আলোচনা), Conclusion (উপসংহার), and Key References/Tips.",
};

function buildFallbackResponse(tool: AiToolKind, prompt: string): string {
  const short = prompt.slice(0, 120);
  switch (tool) {
    case "math-solver":
      return `**ধাপে ধাপে সমাধান নির্দেশিকা**\n\n১. **প্রশ্ন:** ${short}\n২. **করণীয়:** প্রদত্ত মানগুলো আলাদা করে লিখুন এবং প্রযোজ্য বীজগণিতীয় বা জ্যামিতিক সূত্র নির্বাচন করুন।\n৩. **পরামর্শ:** দ্বিঘাত বা রৈখিক সমীকরণ হলে আমাদের **Equation Solver** (/tools/equation-solver) বা **Science Calculator** (/tools/science-calculator) দিয়ে সাথে সাথেই যাচাই করতে পারেন।`;
    case "grammar-checker":
      return `**Grammar Review Summary**\n\n- **মূল লেখা:** "${short}"\n- **পরামর্শ:**\n  ১. Subject-Verb Agreement (যেমন: He/She + verb-s/es) যাচাই করুন।\n  ২. Tense-এর ধারাবাহিকতা ঠিক আছে কি না দেখুন।\n  ৩. বাক্যের শুরুতে Capital letter এবং শেষে সঠিক Punctuation (./?) ব্যবহার করুন।`;
    case "mcq-generator":
      return JSON.stringify([
        {
          question: `${short || "সাধারণ বিজ্ঞান"} সম্পর্কিত মৌলিক ধারণা কোনটি?`,
          options: [
            "নিয়মিত অনুশীলন ও মূল পাঠ্যবই অধ্যয়ন",
            "শুধু মুখস্থ করা",
            "উদাহরণ ছাড়া পড়া",
            "কোনোটিই নয়",
          ],
          correctIndex: 0,
          explanation: "মূল পাঠ্যবই ও নিয়মিত অনুশীলন পরীক্ষার প্রস্তুতির সেরা উপায়।",
        },
      ]);
    case "pdf-translator":
      return `অনুবাদের জন্য প্রদত্ত অংশ:\n"${short}"\n\n*(এই মুহূর্তে অনুবাদ সার্ভার ব্যস্ত রয়েছে। অনুগ্রহ করে ছোট অংশে ভাগ করে পুনরায় চেষ্টা করুন।)*`;
    case "career-guide":
      return `**ক্যারিয়ার ও উচ্চশিক্ষা রোডম্যাপ**\n\n১. **প্রাথমিক লক্ষ্য:** আপনার বর্তমান শ্রেণি ও বিভাগের (বিজ্ঞান/মানবিক/ব্যবসায়) মূল বিষয়গুলোতে শক্ত ভিত্তি তৈরি করুন।\n২. **বিশ্ববিদ্যালয় ও ভর্তি প্রস্তুতি:** HSC-র পর BUET/DU/RU/CU/GST বা মেডিকেল/ইঞ্জিনিয়ারিং ভর্তি পরীক্ষার সিলেবাস অনুযায়ী এখন থেকেই MCQ ও লিখিত অনুশীলন করুন।\n৩. **আধুনিক দক্ষতা:** ইংরেজি যোগাযোগ, কম্পিউটার ও সমস্যা সমাধানের দক্ষতা গড়ে তুলুন।`;
    case "assignment-helper":
      return `**অ্যাসাইনমেন্ট কাঠামো (Outline)**\n\n- **শিরোনাম:** ${short || "অ্যাসাইনমেন্ট শিরোনাম"}\n- **১. ভূমিকা:** বিষয়ের সংক্ষিপ্ত পরিচিতি ও গুরুত্ব।\n- **২. মূল আলোচনা:** ৩–৪টি উপ-শিরোনামে তথ্য, উদাহরণ ও বিশ্লেষণ।\n- **৩. উপসংহার:** সারমর্ম ও নিজস্ব মতামত।\n\n*(টিপস: অ্যাসাইনমেন্টের কভার পেজ বানাতে আমাদের Cover Page Maker টুল ব্যবহার করুন।)*`;
    default:
      return `**স্টাডি গাইড (${short || "টপিক"})**\n\n১. প্রথমে পাঠ্যবইয়ের মূল সংজ্ঞা ও ধারণাগুলো চিহ্নিত করুন।\n২. গুরুত্বপূর্ণ সূত্র বা পয়েন্টগুলো খাতায় নোট করুন।\n৩. অধ্যায় শেষে নীলফামারী ক্যাডেট একাডেমির অনলাইন মডেল টেস্ট দিয়ে নিজেকে যাচাই করুন।`;
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`tools_ai_${ip}`);
    if (!rl.success) {
      return NextResponse.json(
        { error: "অনেকগুলো অনুরোধ পাঠানো হয়েছে, অনুগ্রহ করে একটু পর চেষ্টা করুন।" },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const tool = String(body?.tool || "study-assistant") as AiToolKind;
    const prompt = String(body?.prompt || "").trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে প্রয়োজনীয় প্রশ্ন বা টেক্সট লিখুন।" },
        { status: 400 }
      );
    }

    const systemPrompt =
      TOOL_SYSTEM_PROMPTS[tool] || TOOL_SYSTEM_PROMPTS["study-assistant"];

    const { text, provider } = await generateToolAiText({
      systemPrompt,
      userPrompt: prompt,
      maxTokens: 1600,
    });

    if (text) {
      return NextResponse.json({ result: text, provider });
    }

    return NextResponse.json({
      result: buildFallbackResponse(tool, prompt),
      provider: "fallback",
    });
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি প্রক্রিয়া করা যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}

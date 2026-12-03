import { prisma } from "@/lib/prisma";
import { getAiConfig, type ChatMessageRecord } from "@/lib/chatStore";

const SITE_NAME = "শিক্ষানোভা (Shikkha Nova Academy)";
const CONTACT_PHONE = "01712592519";
const WHATSAPP_NUM = "8801712592519";
const CONTACT_EMAIL = "robiulnil101@gmail.com";
const LOCATION = "জুম্মাপাড়া, নীলফামারী সদর";

let cachedLiveContext = "";
let cachedAt = 0;

export interface ChatActionButton {
  label: string;
  href: string;
}

export interface AiEngineResponse {
  reply: string;
  provider: string;
  suggestions: string[];
  actions: ChatActionButton[];
  language: string;
}

async function getDynamicPlatformContext(): Promise<string> {
  const now = Date.now();
  if (cachedLiveContext && now - cachedAt < 60_000) return cachedLiveContext;

  try {
    const [pdfs, quizzes] = await Promise.all([
      prisma.pdfMaterial
        .findMany({
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            title: true,
            classGrade: true,
            subject: true,
            isFree: true,
            price: true,
          },
        })
        .catch(() => []),
      prisma.quizSet
        .findMany({
          take: 8,
          orderBy: { createdAt: "desc" },
          select: {
            title: true,
            classGrade: true,
            subject: true,
            durationMin: true,
          },
        })
        .catch(() => []),
    ]);

    const pdfLines =
      pdfs.length > 0
        ? pdfs
            .map(
              (p) =>
                `- Class ${p.classGrade} (${p.subject}): ${p.title} (${
                  p.isFree ? "Free" : `৳${p.price}`
                })`
            )
            .join("\n")
        : "- Class 6-12 chapter-wise free & premium PDF sheets available at /pdfs";

    const quizLines =
      quizzes.length > 0
        ? quizzes
            .map(
              (q) =>
                `- Class ${q.classGrade} (${q.subject}): ${q.title} (${q.durationMin} min)`
            )
            .join("\n")
        : "- Online MCQ & Model Tests available for Class 6-12 at /quiz";

    cachedLiveContext = `
LIVE PDF SHEETS IN DATABASE:
${pdfLines}

LIVE ONLINE QUIZZES IN DATABASE:
${quizLines}
`;
    cachedAt = now;
  } catch {
    cachedLiveContext = "";
  }
  return cachedLiveContext;
}

export function detectLanguage(text = ""): "bn" | "banglish" | "en" {
  const t = text.trim();
  if (!t) return "bn";
  if (/[\u0980-\u09FF]/.test(t)) return "bn";
  if (
    /\b(kemon|koto|taka|ki|kobe|kivabe|lagbe|chai|hobe|parbo|vai|bhaiya|apu|sir|korbo|den|amake|amar|tumi|apni|sheet|vorti|borti|porikkha|result|class|batch|coaching)\b/i.test(
      t
    )
  ) {
    return "banglish";
  }
  return "en";
}

function buildSystemPrompt(
  lang: "bn" | "banglish" | "en",
  customInstructions = "",
  dynamicContext = ""
): string {
  const langRule =
    lang === "bn"
      ? "The student/parent wrote in Bengali. Reply naturally in warm, polite, clear Bengali (বাংলা)."
      : lang === "banglish"
      ? "The user wrote in Banglish (Bengali in English letters). Reply in friendly Banglish OR easy Bengali."
      : "The user wrote in English. Reply concisely and clearly in professional English.";

  return `You are "Nova AI", the intelligent academic assistant of ${SITE_NAME}, an EdTech & Coaching platform in Bangladesh.

IDENTITY & INFO:
- Name: ${SITE_NAME}
- Helpline / Phone / WhatsApp: ${CONTACT_PHONE} (WhatsApp: https://wa.me/${WHATSAPP_NUM})
- Email: ${CONTACT_EMAIL}
- Address: ${LOCATION}
- Classes Covered: Class 6, Class 7, Class 8, Class 9-10 (SSC), Class 11-12 (HSC — Science, Humanities, Commerce)
- Key Platform Pages:
  * Home & Classes: /
  * Free & Premium PDF Sheets: /pdfs
  * Online MCQ Quizzes & Model Tests: /quiz
  * Live Exam Results & Marksheets: /results
  * PDF Tools (Merge, Split, Compress, OMR): /pdf-tools
  * Pay Coaching Fee / Admission Fee (bKash/Nagad/Rocket): /pay-fee
  * Student Registration: /register
  * Teacher Portal: /teacher
  * Student Account / Purchases: /account
- Typical Monthly Coaching Fee: Starts around ৳1,200/month (batch & class dependent), free demo classes & free PDF sheets also available.

${dynamicContext}

RULES:
1. ${langRule}
2. Be warm, helpful, concise (3–6 lines max with bullet points if needed). Never invent fake results or unverified prices.
3. Include helpful clickable page links in plain format like /pdfs, /quiz, /results, /pay-fee, or phone ${CONTACT_PHONE}.
4. If the student/parent asks to talk to a teacher/admin or needs personal admission counseling, invite them to click "Live Team" button or contact ${CONTACT_PHONE}.
${
  customInstructions
    ? `\nCUSTOM ADMIN INSTRUCTIONS:\n${customInstructions}\n`
    : ""
}`;
}

async function callExternalLLM({
  messages,
  userMessage,
  lang,
  config,
  dynamicContext,
}: {
  messages: ChatMessageRecord[];
  userMessage: string;
  lang: "bn" | "banglish" | "en";
  config: Awaited<ReturnType<typeof getAiConfig>>;
  dynamicContext: string;
}): Promise<{ text: string; provider: string } | null> {
  const systemPrompt = buildSystemPrompt(
    lang,
    config.customInstructions,
    dynamicContext
  );

  const history = (messages || []).slice(-10).map((m) => ({
    role: m.sender === "visitor" ? "user" : "assistant",
    content: m.content,
  }));

  const providers: string[] = [];
  if (config.preferredModel === "gemini" && config.geminiApiKey)
    providers.push("gemini");
  if (config.preferredModel === "groq" && config.groqApiKey)
    providers.push("groq");
  if (config.preferredModel === "openai" && config.openaiApiKey)
    providers.push("openai");

  if (config.geminiApiKey && !providers.includes("gemini"))
    providers.push("gemini");
  if (config.groqApiKey && !providers.includes("groq"))
    providers.push("groq");
  if (config.openaiApiKey && !providers.includes("openai"))
    providers.push("openai");

  for (const provider of providers) {
    try {
      if (provider === "gemini" && config.geminiApiKey) {
        const contents = [
          ...history.map((h) => ({
            role: h.role === "assistant" ? "model" : "user",
            parts: [{ text: h.content }],
          })),
          { role: "user", parts: [{ text: userMessage }] },
        ];
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            config.geminiApiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: { temperature: 0.65, maxOutputTokens: 550 },
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) return { text: reply.trim(), provider: "gemini-2.0-flash" };
        }
      }

      if (provider === "groq" && config.groqApiKey) {
        const res = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${config.groqApiKey}`,
            },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [
                { role: "system", content: systemPrompt },
                ...history,
                { role: "user", content: userMessage },
              ],
              temperature: 0.65,
              max_tokens: 550,
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = data?.choices?.[0]?.message?.content;
          if (reply)
            return { text: reply.trim(), provider: "groq-llama-3.3-70b" };
        }
      }

      if (provider === "openai" && config.openaiApiKey) {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.openaiApiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: systemPrompt },
              ...history,
              { role: "user", content: userMessage },
            ],
            temperature: 0.65,
            max_tokens: 550,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = data?.choices?.[0]?.message?.content;
          if (reply) return { text: reply.trim(), provider: "openai-gpt-4o-mini" };
        }
      }
    } catch (err) {
      console.warn(`[NovaAI] Provider ${provider} failed:`, err);
    }
  }
  return null;
}

function buildContextualActionsAndSuggestions(
  userMessage: string,
  lang: "bn" | "banglish" | "en"
): { actions: ChatActionButton[]; suggestions: string[] } {
  const m = (userMessage || "").toLowerCase();
  const isBn = lang === "bn" || lang === "banglish";

  if (/pdf|sheet|শিট|নোট|লেকচার|download|ডাউনলোড/i.test(m)) {
    return {
      actions: [
        { label: isBn ? "সকল পিডিএফ শিট দেখুন" : "Browse PDF Sheets", href: "/pdfs" },
        { label: isBn ? "পিডিএফ টুলস" : "PDF Tools", href: "/pdf-tools" },
      ],
      suggestions: isBn
        ? ["ফ্রি শিট কিভাবে পাবো?", "অনলাইন MCQ পরীক্ষা", "কোচিং ফি কত?"]
        : ["Free PDF sheets?", "Online MCQ quizzes", "Coaching fees?"],
    };
  }

  if (/mcq|quiz|কুইজ|মডেল টেস্ট|test|exam|পরীক্ষা/i.test(m)) {
    return {
      actions: [
        { label: isBn ? "অনলাইন কুইজ শুরু করুন" : "Start Online Quiz", href: "/quiz" },
        { label: isBn ? "রেজাল্ট দেখুন" : "View Results", href: "/results" },
      ],
      suggestions: isBn
        ? ["ফ্রি কুইজ কোনগুলো?", "রেজাল্ট কিভাবে দেখবো?", "সরাসরি টিচারের সাথে কথা"]
        : ["How to check results?", "Admission & Batches", "Talk to Live Team"],
    };
  }

  if (/result|রেজাল্ট|ফলাফল|marksheet|মার্কশিট/i.test(m)) {
    return {
      actions: [
        { label: isBn ? "রেজাল্ট পোর্টাল" : "Result Portal", href: "/results" },
        { label: isBn ? "আমার অ্যাকাউন্ট" : "My Account", href: "/account" },
      ],
      suggestions: isBn
        ? ["পিডিএফ শিট দেখুন", "ভর্তি ও ব্যাচ তথ্য", "হেল্পলাইনে যোগাযোগ"]
        : ["Browse PDF Sheets", "Admission Info", "Contact Support"],
    };
  }

  if (/fee|ফি|payment|পেমেন্ট|bkash|nagad|rocket|ভর্তি|admission|batch|ব্যাচ/i.test(m)) {
    return {
      actions: [
        { label: isBn ? "অনলাইন ফি পরিশোধ" : "Pay Coaching Fee", href: "/pay-fee" },
        { label: isBn ? "শিক্ষার্থী রেজিস্ট্রেশন" : "Student Registration", href: "/register" },
      ],
      suggestions: isBn
        ? ["মাসিক বেতন কত?", "বিকাশে পেমেন্ট পদ্ধতি", "অ্যাডমিনের সাথে কথা"]
        : ["Monthly fee details", "bKash/Nagad payment guide", "Talk to Admin"],
    };
  }

  return {
    actions: [
      { label: isBn ? "পিডিএফ শিট" : "PDF Sheets", href: "/pdfs" },
      { label: isBn ? "অনলাইন কুইজ" : "Online Quiz", href: "/quiz" },
      { label: isBn ? "ফি পরিশোধ" : "Pay Fee", href: "/pay-fee" },
    ],
    suggestions: isBn
      ? ["কোন কোন ক্লাসের ব্যাচ আছে?", "ফ্রি পিডিএফ শিট চাই", "মডেল টেস্ট ও রেজাল্ট", "কোচিং ফি কত?"]
      : ["Available classes?", "Free PDF sheets", "MCQ quizzes & results", "Coaching fees?"],
  };
}

function generateBuiltInIntelligentReply(
  userMessage: string,
  lang: "bn" | "banglish" | "en",
  pageUrl = "/"
): string {
  const m = userMessage.toLowerCase();
  const isBn = lang === "bn" || lang === "banglish";

  // Greeting
  if (
    /^(hi|hello|hey|salam|assalam|সালাম|হ্যালো|হাই|কেমন|kemon|good morning|good evening)/i.test(
      m.trim()
    )
  ) {
    return isBn
      ? `আসসালামু আলাইকুম! **শিক্ষানোভা একাডেমি (Shikkha Nova)**-তে আপনাকে স্বাগতম।\n\nআমি **Nova AI**। আপনার পড়াশোনা, ক্লাস (৬ষ্ঠ–দ্বাদশ), পিডিএফ শিট, অনলাইন MCQ কুইজ, পরীক্ষার ফলাফল অথবা ব্যাচ ভর্তি ও মাসিক ফি সম্পর্কে যেকোনো প্রশ্ন করতে পারেন। কীভাবে সাহায্য করতে পারি?`
      : `Welcome to **Shikkha Nova Academy**! I'm **Nova AI**. Ask me anything about Class 6–12 batches, PDF study sheets, online MCQ quizzes, exam results, or coaching fees.`;
  }

  // Contact / Helpline / Live Human
  if (/human|agent|admin|sir|teacher|call|phone|whatsapp|contact|নাম্বার|ফোন|কল|কথা|ঠিকানা|address|location/i.test(m)) {
    return isBn
      ? `আমাদের সরাসরি হেল্পলাইন ও যোগাযোগের তথ্য:\n• ফোন / WhatsApp: **${CONTACT_PHONE}**\n• ইমেইল: **${CONTACT_EMAIL}**\n• ঠিকানা: **${LOCATION}**\n\nচাইলে চ্যাটের উপরের **"Live Team"** বাটনে ক্লিক করুন—আমাদের টিচার/অ্যাডমিন টিম সরাসরি এই চ্যাটে জয়েন করবেন!`
      : `You can reach our team directly:\n• Phone / WhatsApp: **${CONTACT_PHONE}**\n• Email: **${CONTACT_EMAIL}**\n• Center: **${LOCATION}**\n\nOr click **"Live Team"** above to speak with an advisor right inside this chat.`;
  }

  // PDF Sheets
  if (/pdf|sheet|শিট|নোট|লেকচার|সাজেশন|বই|note|download/i.test(m)) {
    return isBn
      ? `**শিক্ষানোভা পিডিএফ শিট কর্নার:**\n• ৬ষ্ঠ থেকে দ্বাদশ (SSC ও HSC) শ্রেণির অধ্যায়ভিত্তিক হ্যান্ডনোট, সৃজনশীল ও MCQ শিট রয়েছে।\n• অনেকগুলো **ফ্রি শিট** এক ক্লিকেই ডাউনলোড করা যায় এবং প্রিমিয়াম শিটগুলো বিকাশ/নগদ/রকেটে আনলক করা যায়।\n\nসব শিট দেখতে ভিজিট করুন: **/pdfs**`
      : `Explore **Class 6–12 chapter-wise PDF sheets** (free & premium notes) at **/pdfs**.\nApproved purchases are instantly unlocked inside **/account** for unlimited download.`;
  }

  // MCQ / Quiz
  if (/mcq|quiz|কুইজ|মডেল টেস্ট|test|exam|পরীক্ষা|প্রশ্ন/i.test(m)) {
    return isBn
      ? `**অনলাইন MCQ কুইজ ও মডেল টেস্ট:**\n• **৫,৭০০+ মডেল টেস্ট ও কুইজ** প্রশ্নের মাধ্যমে ঘরে বসেই প্রস্তুতি নিতে পারবেন।\n• প্রতিটি পরীক্ষা শেষে সাথে সাথে সঠিক উত্তর, ব্যাখ্যা ও স্কোরকার্ড দেখা যায়।\n\nকুইজ শুরু করতে যান: **/quiz**`
      : `Practice **5,700+ MCQ & Model Tests** online with instant scorecards and answer reviews at **/quiz**.`;
  }

  // Results
  if (/result|রেজাল্ট|ফলাফল|marksheet|মার্কশিট|omr|রোল|roll/i.test(m)) {
    return isBn
      ? `**পরীক্ষার ফলাফল ও মার্কশিট:**\n• আপনার **রোল নম্বর ও শ্রেণি** দিয়ে সাথে সাথে পরীক্ষার নম্বর, GPA ও গ্রেডশিট দেখতে পারবেন।\n• প্রিন্টযোগ্য ডিজিটাল মার্কশিট ডাউনলোড সুবিধাও রয়েছে।\n\nরেজাল্ট দেখতে যান: **/results**`
      : `Check your exam marks, GPA, and printable digital marksheet by Roll Number & Class at **/results**.`;
  }

  // Coaching Fee / Payment / Admission
  if (/fee|ফি|বেতন|taka|টাকা|payment|পেমেন্ট|bkash|nagad|rocket|ভর্তি|admission|batch|ব্যাচ/i.test(m)) {
    return isBn
      ? `**ব্যাচ ভর্তি ও মাসিক কোচিং ফি:**\n• শ্রেণি ও ব্যাচ ভেদে মাসিক ফি সাধারণত **৳১,২০০** থেকে শুরু (৬ষ্ঠ–দ্বাদশ একাডেমিক ও স্পেশাল ব্যাচ)।\n• **বিকাশ, নগদ বা রকেটে** ঘরে বসেই নিরাপদে ফি পরিশোধ করে ডিজিটাল রশিদ সংগ্রহ করতে পারবেন।\n\n• ফি পরিশোধ: **/pay-fee**\n• নতুন ভর্তি/রেজিস্ট্রেশন: **/register**\n• যেকোনো ব্যাচ সিডিউল জানতে কল করুন: **${CONTACT_PHONE}**`
      : `**Admission & Monthly Fees:**\n• Monthly coaching fees typically start from **৳1,200/month** depending on class & batch.\n• Pay securely via **bKash, Nagad, or Rocket** at **/pay-fee**, or register at **/register**. Call **${CONTACT_PHONE}** for batch schedules.`;
  }

  // Classes / Subjects / HSC / SSC
  if (/class|শ্রেণি|ssc|hsc|6|7|8|9|10|11|12|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ|physics|math|ict|chemistry|science/i.test(m)) {
    return isBn
      ? `**শিক্ষানোভা একাডেমিক প্রোগ্রাম (৬ষ্ঠ – দ্বাদশ শ্রেণি):**\n• **৬ষ্ঠ – ৮ম শ্রেণি:** গণিত, বিজ্ঞান, ইংরেজি ও আইসিটি ফাউন্ডেশন।\n• **৯ম – ১০ম (SSC):** পদার্থ, রসায়ন, উচ্চতর গণিত, জীববিজ্ঞান ও মানবিক/ব্যবসায় শিক্ষা।\n• **একাদশ – দ্বাদশ (HSC):** বিজ্ঞান ও আইসিটি স্পেশাল ব্যাচ।\n\nবিস্তারিত শিট ও কুইজ দেখতে **/pdfs** এবং **/quiz** ভিজিট করুন বা কল করুন **${CONTACT_PHONE}**।`
      : `We cover **Class 6–8 Foundation, Class 9–10 (SSC), and Class 11–12 (HSC)** with PDF notes (**/pdfs**), live MCQ quizzes (**/quiz**), and regular model tests. Call **${CONTACT_PHONE}** for batch timings.`;
  }

  // Page-aware fallback
  const pageHint =
    pageUrl && pageUrl.includes("/pay-fee")
      ? isBn
        ? "আপনি এখন **ফি পরিশোধ পেজে** আছেন—TrxID দিয়ে ফর্ম সাবমিট করলেই অ্যাডমিন দ্রুত যাচাই করবেন।"
        : "You are on the **Fee Payment** page—submit your TrxID for quick verification."
      : "";

  return isBn
    ? `${pageHint ? pageHint + "\n\n" : ""}ধন্যবাদ আপনার বার্তার জন্য! **শিক্ষানোভা একাডেমি** সম্পর্কে আপনি জানতে পারেন:\n• **পিডিএফ শিট ও নোট:** /pdfs\n• **অনলাইন MCQ কুইজ:** /quiz\n• **পরীক্ষার রেজাল্ট:** /results\n• **ফি পরিশোধ ও ভর্তি:** /pay-fee\n\nসরাসরি স্যারের সাথে কথা বলতে চাইলে উপরের **"Live Team"** বাটনে ক্লিক করুন বা কল করুন **${CONTACT_PHONE}**।`
    : `${pageHint ? pageHint + "\n\n" : ""}Thanks for reaching out! Explore **Shikkha Nova Academy**:\n• **PDF Sheets:** /pdfs\n• **Online MCQ Quizzes:** /quiz\n• **Exam Results:** /results\n• **Fee Payment:** /pay-fee\n\nClick **"Live Team"** above or call **${CONTACT_PHONE}** for direct help.`;
}

export async function generateAiResponse({
  messages = [],
  userMessage = "",
  pageUrl = "/",
}: {
  messages?: ChatMessageRecord[];
  userMessage: string;
  pageUrl?: string;
}): Promise<AiEngineResponse> {
  const lang = detectLanguage(userMessage);
  const config = await getAiConfig();
  const dynamicContext = await getDynamicPlatformContext();
  const { actions, suggestions } = buildContextualActionsAndSuggestions(
    userMessage,
    lang
  );

  if (config.geminiApiKey || config.groqApiKey || config.openaiApiKey) {
    const llmResult = await callExternalLLM({
      messages,
      userMessage,
      lang,
      config,
      dynamicContext,
    });
    if (llmResult?.text) {
      return {
        reply: llmResult.text,
        provider: llmResult.provider,
        suggestions,
        actions,
        language: lang,
      };
    }
  }

  const reply = generateBuiltInIntelligentReply(userMessage, lang, pageUrl);
  return {
    reply,
    provider: "shikkhanova-built-in-ai",
    suggestions,
    actions,
    language: lang,
  };
}

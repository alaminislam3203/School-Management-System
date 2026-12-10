import toast from "react-hot-toast";
import type { StudyActivityType } from "./streak";
import { triggerCelebrationConfetti } from "./confetti";

export async function recordStudyActivity(type: StudyActivityType) {
  try {
    const res = await fetch("/api/student/streak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.success) return null;

    try {
      window.dispatchEvent(new CustomEvent("sn-streak-updated", { detail: data }));
    } catch {}

    if (data.leveledUpTier) {
      triggerCelebrationConfetti({ intensity: "milestone" });
      toast.success(
        `অভিনন্দন! আপনি ${data.leveledUpTier.bnName} (${data.leveledUpTier.name}) র‍্যাংকে উন্নীত হয়েছেন!`,
        { duration: 5000 }
      );
    } else if (data.freezeUsed) {
      toast.success(
        `Streak Freeze ব্যবহার করে আপনার ${data.currentStreak} দিনের স্ট্রিক রক্ষা করা হয়েছে! (+${data.xpEarned} XP)`,
        { duration: 4500 }
      );
    } else if (data.streakIncremented) {
      toast.success(
        `${data.currentStreak} দিনের স্ট্রিক সম্পন্ন! (+${data.xpEarned} XP)`,
        { duration: 3500 }
      );
    }

    return data;
  } catch {
    return null;
  }
}

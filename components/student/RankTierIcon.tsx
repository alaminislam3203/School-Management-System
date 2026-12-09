import React from "react";
import {
  FaSeedling,
  FaMedal,
  FaShieldHalved,
  FaTrophy,
  FaCrown,
  FaGem,
} from "react-icons/fa6";

export function RankTierIcon({
  tierId,
  className = "w-4 h-4",
}: {
  tierId?: string | null;
  className?: string;
}) {
  switch (tierId) {
    case "BRONZE":
      return <FaMedal className={`text-amber-500 shrink-0 ${className}`} />;
    case "SILVER":
      return <FaMedal className={`text-slate-300 shrink-0 ${className}`} />;
    case "TITANIUM":
      return <FaShieldHalved className={`text-sky-400 shrink-0 ${className}`} />;
    case "GOLD":
      return <FaTrophy className={`text-yellow-400 shrink-0 ${className}`} />;
    case "PLATINUM":
      return <FaCrown className={`text-cyan-300 shrink-0 ${className}`} />;
    case "DIAMOND":
      return <FaGem className={`text-indigo-300 shrink-0 ${className}`} />;
    default:
      return <FaSeedling className={`text-emerald-400 shrink-0 ${className}`} />;
  }
}

"use client";

import React from "react";

const SUB_MAP: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
};

const SUP_MAP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "+": "⁺",
  "-": "⁻",
};

function toSub(s: string): string {
  return s
    .split("")
    .map((c) => SUB_MAP[c] || c)
    .join("");
}

function toSup(s: string): string {
  return s
    .split("")
    .map((c) => SUP_MAP[c] || c)
    .join("");
}

function humanizeLatex(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\\text\{([^}]*)\}/g, "$1");
  s = s.replace(/\\mathrm\{([^}]*)\}/g, "$1");
  s = s.replace(/\\xrightarrow\[([^\]]*)\]\{([^}]*)\}/g, " ──($2 / $1)──▶ ");
  s = s.replace(/\\xrightarrow\{([^}]*)\}/g, " ──($1)──▶ ");
  s = s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)");
  s = s.replace(/\\sqrt\{([^}]*)\}/g, "√($1)");
  s = s.replace(/\\rightarrow|\\to/g, "→");
  s = s.replace(/\\leftarrow/g, "←");
  s = s.replace(/\\times/g, "×");
  s = s.replace(/\\div/g, "÷");
  s = s.replace(/\\pm/g, "±");
  s = s.replace(/\\leq/g, "≤");
  s = s.replace(/\\geq/g, "≥");
  s = s.replace(/\\neq/g, "≠");
  s = s.replace(/\\approx/g, "≈");
  s = s.replace(/\\theta/g, "θ");
  s = s.replace(/\\pi/g, "π");
  s = s.replace(/\\alpha/g, "α");
  s = s.replace(/\\beta/g, "β");
  s = s.replace(/\\Delta/g, "Δ");
  s = s.replace(/\\cdot/g, "·");
  s = s.replace(/\\degree|\^\\circ/g, "°");
  s = s.replace(/_\{([^}]*)\}/g, (_, g) => toSub(g));
  s = s.replace(/_([0-9+-])/g, (_, g) => toSub(g));
  s = s.replace(/\^\{([^}]*)\}/g, (_, g) => toSup(g));
  s = s.replace(/\^([0-9+-])/g, (_, g) => toSup(g));
  s = s.replace(/[{}]/g, "");
  return s.replace(/\s+/g, " ").trim();
}

function renderInline(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("$$") && part.endsWith("$$")) {
      return (
        <span
          key={idx}
          className="inline-block my-1 px-3 py-1.5 rounded-lg bg-blue-50/90 border border-blue-200/80 text-[#772B91] font-semibold text-sm"
        >
          {humanizeLatex(part.slice(2, -2))}
        </span>
      );
    }
    if (part.startsWith("$") && part.endsWith("$")) {
      return (
        <span
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-[#772B91] font-semibold"
        >
          {humanizeLatex(part.slice(1, -1))}
        </span>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-[#C8102E] font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function FormattedAiContent({ content }: { content: string }) {
  const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    // Display math block $$ ... $$
    if (line.startsWith("$$")) {
      let mathText = line;
      if (!line.endsWith("$$") || line === "$$") {
        i++;
        while (i < lines.length) {
          mathText += " " + lines[i].trim();
          if (lines[i].trim().endsWith("$$")) break;
          i++;
        }
      }
      const inner = mathText.replace(/^\$\$/, "").replace(/\$\$$/, "");
      blocks.push(
        <div
          key={`math-${i}`}
          className="my-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50/70 border border-blue-200/80 text-center text-sm sm:text-base font-bold text-[#772B91] overflow-x-auto"
        >
          {humanizeLatex(inner)}
        </div>
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line)) {
      blocks.push(<hr key={`hr-${i}`} className="my-4 border-slate-200/80" />);
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/^\*\*(.*)\*\*$/, "$1");
      blocks.push(
        <div
          key={`h-${i}`}
          className={`flex items-center gap-2 ${
            level <= 2 ? "mt-5 mb-2" : "mt-4 mb-1.5"
          }`}
        >
          <span className="w-1 h-4 rounded-full bg-[#772B91] shrink-0" />
          <h3
            className={`font-black text-[#772B91] ${
              level <= 2 ? "text-base sm:text-lg" : "text-sm sm:text-base"
            }`}
          >
            {renderInline(headingText)}
          </h3>
        </div>
      );
      i++;
      continue;
    }

    // Unordered list (* or - or •)
    if (/^[*\-•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[*\-•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[*\-•]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#772B91] mt-2 shrink-0" />
              <span className="flex-1">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. or ১.)
    if (/^(?:\d+|[০-৯]+)[.)]\s+/.test(line)) {
      const items: Array<{ num: string; text: string }> = [];
      while (
        i < lines.length &&
        /^(?:\d+|[০-৯]+)[.)]\s+/.test(lines[i].trim())
      ) {
        const m = lines[i].trim().match(/^((?:\d+|[০-৯]+)[.)])\s+(.+)$/);
        if (m) items.push({ num: m[1], text: m[2] });
        i++;
      }
      blocks.push(
        <div key={`ol-${i}`} className="my-2.5 space-y-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 text-sm text-slate-700 leading-relaxed"
            >
              <span className="px-2 py-0.5 rounded-md bg-[#772B91] text-white text-xs font-black shrink-0">
                {item.num.replace(/[.)]/, "")}
              </span>
              <span className="flex-1">{renderInline(item.text)}</span>
            </div>
          ))}
        </div>
      );
      continue;
    }

    // Regular paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="my-2 text-sm text-slate-700 leading-relaxed font-medium"
      >
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5">{blocks}</div>;
}

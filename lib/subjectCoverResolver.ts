/**
 * Universal Subject Cover Resolver & Alias Matching Engine
 * Guarantees that any NCTB book cover uploaded in Admin Subjects Management
 * reliably resolves and renders across /quiz, /quiz/subject, and throughout the app
 * regardless of name variations (e.g., 'বাংলা ২য় পত্র' vs 'বাংলা ব্যাকরণ ও নির্মিতি (২য় পত্র)',
 * 'English' vs 'ইংরেজি', 'ICT' vs 'তথ্য ও যোগাযোগ প্রযুক্তি', etc.)
 */

// Normalizes Bengali digits and letter variants (২য় vs ২য়, ১ম, etc.)
export function normalizeBengaliText(str: string): string {
  if (!str) return '';
  return str
    .replace(/২য়/g, '২য়')
    .replace(/১ম/g, '১ম')
    .replace(/৩য়/g, '৩য়')
    .replace(/৪র্থ/g, '৪র্থ')
    .replace(/৫ম/g, '৫ম')
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // remove zero-width spaces
    .trim();
}

/**
 * Generates all canonical aliases and variations for a given subject & class
 */
export function generateSubjectAliases(
  classGrade: number | string,
  rawSubjectName: string,
  rawBookTitle?: string
): string[] {
  const c = String(classGrade).trim();
  const sub = normalizeBengaliText(rawSubjectName || '');
  const title = normalizeBengaliText(rawBookTitle || '');

  // Extract clean name before parentheses
  const cleanName = sub.split(' (')[0].trim();
  const parenContent = sub.includes('(') ? sub.split('(')[1]?.replace(/\)/g, '').trim() : '';

  const aliasesSet = new Set<string>();

  // Add basic keys
  if (sub) aliasesSet.add(sub);
  if (cleanName) aliasesSet.add(cleanName);
  if (parenContent) aliasesSet.add(parenContent);
  if (title) {
    aliasesSet.add(title);
    const cleanTitle = title.split(' (')[0].trim();
    if (cleanTitle) aliasesSet.add(cleanTitle);
  }

  // 1. Bangla 2nd Paper (বাংলা ২য় পত্র) variations
  if (
    sub.includes('২য়') ||
    sub.includes('২য়') ||
    sub.includes('ব্যাকরণ') ||
    cleanName.includes('ব্যাকরণ') ||
    sub.toLowerCase().includes('2nd') ||
    (sub.includes('বাংলা') && (sub.includes('২') || sub.includes('২য়')))
  ) {
    if (sub.includes('বাংলা') || title.includes('বাংলা') || cleanName.includes('বাংলা')) {
      aliasesSet.add('বাংলা ২য় পত্র');
      aliasesSet.add('বাংলা ২য় পত্র');
      aliasesSet.add('বাংলা ব্যাকরণ ও নির্মিতি (২য় পত্র)');
      aliasesSet.add('বাংলা ব্যাকরণ ও নির্মিতি (২য় পত্র)');
      aliasesSet.add('বাংলা ব্যাকরণ ও নির্মিতি');
      aliasesSet.add('বাংলা ব্যাকরণ');
      aliasesSet.add('বাংলা ২য়');
      aliasesSet.add('বাংলা ২য়');
      aliasesSet.add('Bangla 2nd Paper');
      aliasesSet.add('Bangla 2nd');
    }
  }

  // 2. Bangla 1st Paper (বাংলা ১ম পত্র) variations
  if (
    sub.includes('১ম') ||
    sub.includes('চারুপাঠ') ||
    title.includes('চারুপাঠ') ||
    title.includes('আমার বাংলা বই') ||
    (sub === 'বাংলা' && Number(c) <= 5)
  ) {
    if (sub.includes('বাংলা') || title.includes('বাংলা') || cleanName.includes('বাংলা') || sub.includes('চারুপাঠ')) {
      aliasesSet.add('বাংলা ১ম পত্র');
      aliasesSet.add('বাংলা ১ম পত্র (চারুপাঠ)');
      aliasesSet.add('চারুপাঠ');
      aliasesSet.add('চারুপাঠ ও আনন্দপাঠ');
      aliasesSet.add('আমার বাংলা বই');
      aliasesSet.add('বাংলা ১ম');
      aliasesSet.add('বাংলা');
      aliasesSet.add('Bangla 1st Paper');
      aliasesSet.add('Bangla 1st');
      aliasesSet.add('Bangla');
    }
  }

  // 3. English 1st Paper / English variations
  if (
    sub.toLowerCase().includes('english') ||
    sub.includes('ইংরেজি') ||
    title.toLowerCase().includes('english')
  ) {
    const isSecond =
      sub.includes('২য়') ||
      sub.includes('২য়') ||
      sub.toLowerCase().includes('grammar') ||
      sub.toLowerCase().includes('2nd') ||
      title.toLowerCase().includes('grammar');

    if (isSecond) {
      aliasesSet.add('ইংরেজি ২য় পত্র');
      aliasesSet.add('ইংরেজি ২য় পত্র');
      aliasesSet.add('ইংরেজি ২য় পত্র (English Grammar)');
      aliasesSet.add('English Grammar and Composition');
      aliasesSet.add('English Grammar');
      aliasesSet.add('English 2nd Paper');
      aliasesSet.add('English 2nd');
      aliasesSet.add('ইংরেজি ২য়');
      aliasesSet.add('ইংরেজি ২য়');
    } else {
      aliasesSet.add('ইংরেজি ১ম পত্র');
      aliasesSet.add('ইংরেজি ১ম পত্র (English for Today)');
      aliasesSet.add('English for Today');
      aliasesSet.add('English 1st Paper');
      aliasesSet.add('English 1st');
      aliasesSet.add('ইংরেজি ১ম');
      aliasesSet.add('ইংরেজি');
      aliasesSet.add('English');
    }
  }

  // 4. Mathematics & Higher Mathematics variations
  const isHigherMath =
    sub.includes('উচ্চতর') ||
    cleanName.includes('উচ্চতর') ||
    title.includes('উচ্চতর') ||
    sub.toLowerCase().includes('higher');

  if (isHigherMath) {
    aliasesSet.add('উচ্চতর গণিত');
    aliasesSet.add('উচ্চতর গণিত (Higher Mathematics)');
    aliasesSet.add('উচ্চতর গণিত (বিজ্ঞান)');
    aliasesSet.add('উচ্চতর গণিত — ৯ম-১০ম শ্রেণি (NCTB)');
    aliasesSet.add('উচ্চতর গণিত (১০ম শ্রেণি / SSC - NCTB)');
    aliasesSet.add('উচ্চতর গণিত (৯ম-১০ম শ্রেণি - NCTB)');
    aliasesSet.add('উচ্চতর গণিত ১ম পত্র');
    aliasesSet.add('উচ্চতর গণিত ২য় পত্র');
    aliasesSet.add('উচ্চতর গণিত ২য় পত্র');
    aliasesSet.add('Higher Mathematics');
    aliasesSet.add('Higher Math');
  } else if (
    sub.includes('গণিত') ||
    sub.toLowerCase().includes('math') ||
    title.includes('গণিত')
  ) {
    aliasesSet.add('গণিত');
    aliasesSet.add('গণিত (General Mathematics)');
    aliasesSet.add('গণিত (Mathematics)');
    aliasesSet.add('সাধারণ গণিত');
    aliasesSet.add('মাধ্যমিক গণিত');
    aliasesSet.add('মাধ্যমিক গণিত (৯ম-১০ম শ্রেণি - NCTB)');
    aliasesSet.add('মাধ্যমিক গণিত (১০ম শ্রেণি / SSC - NCTB)');
    aliasesSet.add('প্রাথমিক গণিত');
    aliasesSet.add('প্রাথমিক গণিত (Mathematics)');
    aliasesSet.add('General Mathematics');
    aliasesSet.add('Mathematics');
    aliasesSet.add('Math');
  }

  // 5. Science variations
  if (
    sub.includes('বিজ্ঞান') ||
    sub.toLowerCase().includes('science') ||
    title.includes('বিজ্ঞান')
  ) {
    if (!sub.includes('সমাজ') && !sub.includes('গার্হস্থ্য')) {
      aliasesSet.add('বিজ্ঞান');
      aliasesSet.add('প্রাথমিক বিজ্ঞান');
      aliasesSet.add('সাধারণ বিজ্ঞান');
      aliasesSet.add('বিজ্ঞান (Science)');
      aliasesSet.add('Science');
    }
  }

  // 6. ICT variations
  if (
    sub.toLowerCase().includes('ict') ||
    sub.includes('তথ্য ও যোগাযোগ') ||
    title.toLowerCase().includes('ict')
  ) {
    aliasesSet.add('ICT');
    aliasesSet.add('তথ্য ও যোগাযোগ প্রযুক্তি');
    aliasesSet.add('তথ্য ও যোগাযোগ প্রযুক্তি (ICT)');
    aliasesSet.add('তথ্য ও যোগাযোগ প্রযুক্তি (আইসিটি)');
    aliasesSet.add('আইসিটি');
  }

  // 7. BGS (বাংলাদেশ ও বিশ্বপরিচয়) variations
  if (
    sub.includes('বাংলাদেশ ও বিশ্বপরিচয়') ||
    sub.toLowerCase().includes('bgs') ||
    title.includes('বাংলাদেশ ও বিশ্বপরিচয়')
  ) {
    aliasesSet.add('বাংলাদেশ ও বিশ্বপরিচয়');
    aliasesSet.add('বাংলাদেশ ও বিশ্বপরিচয় (BGS)');
    aliasesSet.add('BGS');
  }

  // 8. Islam / Religious Education
  if (sub.includes('ইসলাম')) {
    aliasesSet.add('ইসলাম ও নৈতিক শিক্ষা');
    aliasesSet.add('ইসলাম শিক্ষা');
    aliasesSet.add('ইসলাম');
  }
  if (sub.includes('হিন্দু')) {
    aliasesSet.add('হিন্দুধর্ম ও নৈতিক শিক্ষা');
    aliasesSet.add('হিন্দুধর্ম শিক্ষা');
    aliasesSet.add('হিন্দুধর্ম');
  }

  // 9. Agriculture (কৃষিশিক্ষা) variations
  if (
    sub.includes('কৃষি') ||
    cleanName.includes('কৃষি') ||
    title.includes('কৃষি') ||
    sub.toLowerCase().includes('agriculture')
  ) {
    aliasesSet.add('কৃষিশিক্ষা');
    aliasesSet.add('কৃষি শিক্ষা');
    aliasesSet.add('কৃষিশিক্ষা (Agriculture Studies)');
    aliasesSet.add('কৃষি শিক্ষা (Agriculture Studies)');
    aliasesSet.add('কৃষিশিক্ষা (৬ষ্ঠ শ্রেণি - NCTB)');
    aliasesSet.add('কৃষিশিক্ষা (৭ম শ্রেণি - NCTB)');
    aliasesSet.add('কৃষিশিক্ষা (৮ম শ্রেণি - NCTB)');
    aliasesSet.add('কৃষি শিক্ষা (৬ষ্ঠ শ্রেণি - NCTB)');
    aliasesSet.add('কৃষি শিক্ষা (৭ম শ্রেণি - NCTB)');
    aliasesSet.add('কৃষি শিক্ষা (৮ম শ্রেণি - NCTB)');
    aliasesSet.add('কৃষিশিক্ষা (৯ম-১০ম শ্রেণি - NCTB)');
    aliasesSet.add('Agriculture Studies');
    aliasesSet.add('Agriculture');
  }

  // 10. Home Science (গার্হস্থ্য বিজ্ঞান) variations
  if (
    sub.includes('গার্হস্থ্য') ||
    cleanName.includes('গার্হস্থ্য') ||
    title.includes('গার্হস্থ্য') ||
    sub.toLowerCase().includes('home science')
  ) {
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান');
    aliasesSet.add('গার্হস্থ্যবিজ্ঞান');
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান (Home Science)');
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান (৬ষ্ঠ শ্রেণি - NCTB)');
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান (৭ম শ্রেণি - NCTB)');
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান (৮ম শ্রেণি - NCTB)');
    aliasesSet.add('গার্হস্থ্য বিজ্ঞান (৯ম-১০ম শ্রেণি - NCTB)');
    aliasesSet.add('Home Science');
  }

  // Build full list strictly with class-prefixed keys first, then plain subject aliases for fallback
  const results: string[] = [];
  Array.from(aliasesSet).forEach((alias) => {
    if (alias) {
      results.push(`${c}_${alias}`);
    }
  });
  // Also append raw aliases (used ONLY for neutral SVG icons, never for cross-class photos)
  Array.from(aliasesSet).forEach((alias) => {
    if (alias) {
      results.push(alias);
    }
  });

  return Array.from(new Set(results));
}

/**
 * Checks if a cover URL is an uploaded real image (Cloudinary or HTTP URL)
 * rather than a fallback SVG placeholder like '/books/bangla.svg'
 */
export function isRealUploadedCover(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/books/')) return false; // generic SVG placeholder
  if (trimmed.includes('/shikkha_nova/subject_covers/')) return false; // filter out dead mock batch
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image/')) {
    return true;
  }
  return false;
}

/**
 * Resolves the best cover image for a given class and subject from the covers dictionary.
 * STRICT CLASS ISOLATION RULES:
 * 1. Priority 0: Exact match by `${classGrade}_${subjectCode}` (both Bengali & English digits)
 * 2. Priority 1: Match by `${classGrade}_${subjectAlias}`
 * 3. Cross-class borrowing is strictly prohibited.
 * 4. Fallback to neutral SVG icon or empty string.
 */
export function resolveSubjectCover(
  coversMap: Record<string, string> | undefined | null,
  classGrade: number | string,
  subjectName: string,
  bookTitle?: string,
  subjectCode?: string | number
): string {
  if (!coversMap || typeof coversMap !== 'object') return '';

  const c = String(classGrade).trim();

  // Priority 0: Exact Match by classGrade + subjectCode
  if (subjectCode !== undefined && subjectCode !== null && String(subjectCode).trim()) {
    const rawCode = String(subjectCode).trim();
    const bnCode = rawCode.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    const enCode = rawCode.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

    const codeKeys = [
      `${c}_code_${rawCode}`,
      `${c}_code_${bnCode}`,
      `${c}_code_${enCode}`,
      `${c}_${rawCode}`,
      `${c}_${bnCode}`,
      `${c}_${enCode}`,
    ];

    for (const key of codeKeys) {
      const cover = coversMap[key];
      if (isRealUploadedCover(cover)) {
        return cover;
      }
    }
  }

  const aliases = generateSubjectAliases(classGrade, subjectName, bookTitle);

  // Phase 1: Look for an uploaded REAL image with class-specific key `${c}_...`
  for (const alias of aliases) {
    if (alias.startsWith(`${c}_`)) {
      const cover = coversMap[alias];
      if (isRealUploadedCover(cover)) {
        return cover;
      }
    }
  }

  // Phase 2: Check for direct (classGrade, subjectName) variations with class prefix
  const directKey = `${c}_${subjectName.trim()}`;
  if (isRealUploadedCover(coversMap[directKey])) {
    return coversMap[directKey];
  }
  const cleanSubject = subjectName.split(' (')[0].trim();
  const cleanKey = `${c}_${cleanSubject}`;
  if (isRealUploadedCover(coversMap[cleanKey])) {
    return coversMap[cleanKey];
  }

  // Phase 3: Class-specific fallback (e.g., class-specific SVG or placeholder)
  for (const alias of aliases) {
    if (alias.startsWith(`${c}_`)) {
      const cover = coversMap[alias];
      if (cover) {
        return cover;
      }
    }
  }

  // Phase 4: Neutral default SVG placeholder ONLY (must NOT be a real uploaded photo from another class!)
  for (const alias of aliases) {
    if (!alias.startsWith(`${c}_`)) {
      const cover = coversMap[alias];
      // Only return if it is an SVG placeholder, NEVER a real Cloudinary image of another class!
      if (cover && !isRealUploadedCover(cover)) {
        return cover;
      }
    }
  }

  // Fallback to default neutral SVG if present
  const defaultRaw = coversMap[cleanSubject] || coversMap[subjectName];
  if (defaultRaw && !isRealUploadedCover(defaultRaw)) {
    return defaultRaw;
  }

  return '';
}

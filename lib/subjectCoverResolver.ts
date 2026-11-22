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

  // Build full list with both class-prefixed and non-class-prefixed keys
  const results: string[] = [];
  Array.from(aliasesSet).forEach((alias) => {
    if (alias) {
      results.push(`${c}_${alias}`);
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
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image/')) {
    return true;
  }
  return false;
}

/**
 * Resolves the best cover image for a given class and subject from the covers dictionary.
 * Priority:
 * 1. Class-specific uploaded photo (`${classGrade}_<alias>` with real Cloudinary/HTTP URL)
 * 2. Generic uploaded photo (`<alias>` with real Cloudinary/HTTP URL)
 * 3. Class-specific fallback (any URL)
 * 4. Generic fallback (SVG, etc.)
 */
export function resolveSubjectCover(
  coversMap: Record<string, string> | undefined | null,
  classGrade: number | string,
  subjectName: string,
  bookTitle?: string
): string {
  if (!coversMap || typeof coversMap !== 'object') return '';

  const c = String(classGrade).trim();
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

  // Phase 1.5: Look for an uploaded REAL image in paired class (9 <-> 10, 11 <-> 12)
  const numGrade = Number(c);
  const pairedGrade =
    numGrade === 9 ? 10 : numGrade === 10 ? 9 : numGrade === 11 ? 12 : numGrade === 12 ? 11 : null;
  if (pairedGrade) {
    const pairedPrefix = `${pairedGrade}_`;
    for (const alias of aliases) {
      if (!alias.startsWith(`${c}_`)) {
        const pairedKey = `${pairedPrefix}${alias}`;
        const cover = coversMap[pairedKey];
        if (isRealUploadedCover(cover)) {
          return cover;
        }
      }
    }
  }

  // Phase 2: Look for an uploaded REAL image with generic key (without `${c}_`)
  for (const alias of aliases) {
    if (!alias.startsWith(`${c}_`)) {
      const cover = coversMap[alias];
      if (isRealUploadedCover(cover)) {
        return cover;
      }
    }
  }

  // Phase 3: Any class-specific match (even if SVG or relative path)
  for (const alias of aliases) {
    if (alias.startsWith(`${c}_`)) {
      const cover = coversMap[alias];
      if (cover) {
        return cover;
      }
    }
  }

  // Phase 3.5: Any paired class match (even if SVG or relative path)
  if (pairedGrade) {
    const pairedPrefix = `${pairedGrade}_`;
    for (const alias of aliases) {
      if (!alias.startsWith(`${c}_`)) {
        const pairedKey = `${pairedPrefix}${alias}`;
        const cover = coversMap[pairedKey];
        if (cover) {
          return cover;
        }
      }
    }
  }

  // Phase 4: Any generic match
  for (const alias of aliases) {
    const cover = coversMap[alias];
    if (cover) {
      return cover;
    }
  }

  // Phase 5: Ultimate fallback
  return coversMap[subjectName] || coversMap[subjectName.split(' (')[0].trim()] || '';
}

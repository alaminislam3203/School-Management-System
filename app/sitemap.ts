import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://shikkhanova.com';

  const routes: Array<{
    path: string;
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority: number;
  }> = [
    // Main Landing & Core Features
    { path: '', changeFrequency: 'daily', priority: 1.0 },
    { path: '/quiz', changeFrequency: 'daily', priority: 0.95 },
    { path: '/pdfs', changeFrequency: 'daily', priority: 0.95 },
    { path: '/courses', changeFrequency: 'daily', priority: 0.92 },
    { path: '/results', changeFrequency: 'daily', priority: 0.92 },
    { path: '/leaderboard', changeFrequency: 'daily', priority: 0.85 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/chairman-message', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/notices', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/videos', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/gallery', changeFrequency: 'weekly', priority: 0.75 },
    { path: '/tools/photo-resizer', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/pdf-utility', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/gpa-calculator', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/tools/pdf-protect', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/pdf-booklet', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/pdf-split', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/pdf-to-image', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/age-calculator', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/word-counter', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/document-scanner', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/seat-plan', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/rank-sorter', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/qr-generator', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/bmi-calculator', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/cover-page-maker', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/bijoy-unicode', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/tools/unit-converter', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/flashcards', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/admit-card', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/certificate-maker', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/exam-timer', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/photo-bg', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/ai-math-solver', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/tools/equation-solver', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/science-calculator', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/grammar-checker', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/vocabulary-builder', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/mcq-generator', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/tools/study-planner', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/pdf-translator', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/tools/text-to-speech', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/career-guide', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/tools/ai-study-assistant', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/tools/assignment-helper', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/contact-us', changeFrequency: 'monthly', priority: 0.88 },
    { path: '/pay-fee', changeFrequency: 'monthly', priority: 0.80 },
    { path: '/join-institute', changeFrequency: 'monthly', priority: 0.72 },
    { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.50 },
    { path: '/terms-and-conditions', changeFrequency: 'yearly', priority: 0.50 },
    { path: '/login', changeFrequency: 'monthly', priority: 0.60 },
    { path: '/register', changeFrequency: 'monthly', priority: 0.65 },

    // Smart Teacher Portal & Institution SaaS Tools (High SEO Priority)
    { path: '/teacher', changeFrequency: 'daily', priority: 0.96 },
    { path: '/teacher/register', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/teacher/new-question', changeFrequency: 'daily', priority: 0.95 },
    { path: '/teacher/omr', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/teacher/omr/evaluate', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/teacher/omr/tutorial', changeFrequency: 'monthly', priority: 0.86 },
    { path: '/teacher/omr/tokens', changeFrequency: 'weekly', priority: 0.78 },
    { path: '/teacher/smartboard', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/teacher/question-bank', changeFrequency: 'weekly', priority: 0.92 },
    { path: '/teacher/tutorials', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/teacher/pdf-tools', changeFrequency: 'weekly', priority: 0.88 },
    { path: '/teacher/pdf-tools/protect', changeFrequency: 'weekly', priority: 0.86 },
    { path: '/teacher/pdf-tools/booklet', changeFrequency: 'weekly', priority: 0.86 },
    { path: '/teacher/subscription', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/teacher/exams', changeFrequency: 'weekly', priority: 0.82 },
    { path: '/teacher/routine', changeFrequency: 'weekly', priority: 0.90 },
    { path: '/teacher/my-questions', changeFrequency: 'weekly', priority: 0.75 },
    { path: '/teacher/students', changeFrequency: 'weekly', priority: 0.75 },
    { path: '/teacher/institution', changeFrequency: 'monthly', priority: 0.75 },

    // Class specific Quiz Landing Pages for SEO
    { path: '/quiz?class=class_4', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz?class=class_5', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz?class=class_6', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz?class=class_7', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz?class=class_8', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz?class=class_9_10', changeFrequency: 'daily', priority: 0.90 },
    { path: '/quiz?class=class_11_12', changeFrequency: 'daily', priority: 0.90 },

    // Key Subject Quiz Direct Routes (HSC & SSC & High Value)
    { path: '/quiz/subject?class=class_11_12&subject=ict', changeFrequency: 'daily', priority: 0.90 },
    { path: '/quiz/subject?class=class_11_12&subject=bangla_1st', changeFrequency: 'daily', priority: 0.90 },
    { path: '/quiz/subject?class=class_9_10&subject=general_math', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=bangla_1st', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=english_1st', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=physics', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=chemistry', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=biology', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_9_10&subject=general_science', changeFrequency: 'daily', priority: 0.85 },
    { path: '/quiz/subject?class=class_8&subject=math', changeFrequency: 'daily', priority: 0.80 },
    { path: '/quiz/subject?class=class_5&subject=primary_scholarship', changeFrequency: 'daily', priority: 0.80 },

    // PDF Handnotes category routes
    { path: '/pdfs?class=class_4', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/pdfs?class=class_5', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/pdfs?class=class_6', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/pdfs?class=class_7', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/pdfs?class=class_8', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/pdfs?class=class_9_10', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/pdfs?class=class_11_12', changeFrequency: 'weekly', priority: 0.85 },
  ];

  return routes.map((item) => {
    const cleanPath = item.path === '' ? '/' : item.path.split('?')[0];
    const images: string[] =
      item.path === ''
        ? [
            `${baseUrl}/opengraph-image`,
            `${baseUrl}/api/og?feature=teacher`,
            `${baseUrl}/api/og?feature=omr`,
            `${baseUrl}/api/og?feature=tools`,
            `${baseUrl}/api/og?feature=quiz`,
            `${baseUrl}/api/og?feature=pdfs`,
          ]
        : [`${baseUrl}/api/og?path=${encodeURIComponent(cleanPath)}`];

    return {
      url: `${baseUrl}${item.path}`,
      lastModified: new Date(),
      changeFrequency: item.changeFrequency,
      priority: item.priority,
      images,
    };
  });
}

import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://shikkhanova.com';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/admin/',
          '/account/',
          '/profile/',
          '/attendance/',
          '/password/',
          '/forgot-password/',
          '/forget-password/',
          '/verify-code/',
          '/reset-password/',
          '/my-notes/',
          '/my-pdfs/',
          '/payment/',
        ],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot', 'ClaudeBot'],
        allow: [
          '/',
          '/llms.txt',
          '/quiz',
          '/pdfs',
          '/courses',
          '/results',
          '/teacher',
          '/teacher/register',
          '/teacher/new-question',
          '/teacher/omr',
          '/teacher/omr/evaluate',
          '/teacher/omr/tutorial',
          '/teacher/smartboard',
          '/teacher/pdf-tools',
          '/teacher/pdf-tools/protect',
          '/teacher/pdf-tools/booklet',
          '/teacher/subscription',
          '/about',
          '/chairman-message',
          '/notices',
          '/videos',
          '/gallery',
          '/contact-us',
          '/pay-fee',
        ],
        disallow: ['/admin/', '/api/admin/', '/account/', '/payment/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

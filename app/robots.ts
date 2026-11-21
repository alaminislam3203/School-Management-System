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
          '/password/',
          '/my-notes/',
          '/my-pdfs/',
        ],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot', 'ClaudeBot'],
        allow: [
          '/',
          '/llms.txt',
          '/quiz',
          '/pdfs',
          '/results',
          '/about',
          '/chairman-message',
          '/notices',
          '/videos',
          '/gallery',
          '/pay-fee',
        ],
        disallow: ['/admin/', '/api/admin/', '/account/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

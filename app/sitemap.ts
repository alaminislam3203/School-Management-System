import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://shikkhanova.com';

  const routes: Array<{
    path: string;
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority: number;
  }> = [
    { path: '', changeFrequency: 'daily', priority: 1.0 },
    { path: '/quiz', changeFrequency: 'daily', priority: 0.95 },
    { path: '/pdfs', changeFrequency: 'daily', priority: 0.95 },
    { path: '/results', changeFrequency: 'daily', priority: 0.95 },
    { path: '/leaderboard', changeFrequency: 'daily', priority: 0.85 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/chairman-message', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/notices', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/videos', changeFrequency: 'weekly', priority: 0.80 },
    { path: '/gallery', changeFrequency: 'weekly', priority: 0.75 },
    { path: '/pay-fee', changeFrequency: 'monthly', priority: 0.80 },
    { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.50 },
    { path: '/terms-and-conditions', changeFrequency: 'yearly', priority: 0.50 },
    { path: '/login', changeFrequency: 'monthly', priority: 0.40 },
    { path: '/register', changeFrequency: 'monthly', priority: 0.40 },
  ];

  return routes.map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: new Date(),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));
}

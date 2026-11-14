import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://shikkhanova.com';

  const routes = [
    '',
    '/quiz',
    '/results',
    '/sheets',
    '/notices',
    '/gallery',
    '/achievers',
    '/video-lessons',
    '/pay-fee',
    '/about',
    '/contact-us',
    '/login',
    '/register',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency:
      route === '' || route === '/quiz' || route === '/results'
        ? ('daily' as const)
        : ('weekly' as const),
    priority: route === '' ? 1.0 : route === '/quiz' || route === '/results' ? 0.9 : 0.8,
  }));
}


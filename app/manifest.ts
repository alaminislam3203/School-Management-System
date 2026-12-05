import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'শিক্ষানোভা (shikkhanova)',
    short_name: 'শিক্ষানোভা',
    description: 'শিক্ষানোভা একাডেমি - ৪র্থ থেকে দ্বাদশ শ্রেণি ডিজিটাল শিক্ষা প্ল্যাটফর্ম',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0d6efd',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}


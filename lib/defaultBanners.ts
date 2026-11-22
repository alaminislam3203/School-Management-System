export interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
}

export const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: 'banner-1794223243604',
    title: 'শিক্ষা নোভা একটি কোচিং সেন্টার নয়, এটি একটি আয়োজন সফল শিক্ষা পরিবার — রবিউল ইসলাম',
    imageUrl: '/banners/banner1.webp',
    linkUrl: '/chairman-message',
    displayOrder: 1,
    isActive: true,
    createdAt: '2026-11-09T10:00:00.000Z',
  },
  {
    id: 'banner-1794223360069',
    title: 'শিক্ষানোভা — A+ পাওয়ার সেরা প্রস্তুতি (৪র্থ থেকে দ্বাদশ শ্রেণি)',
    imageUrl: '/banners/banner2.webp',
    linkUrl: '/pdfs',
    displayOrder: 2,
    isActive: true,
    createdAt: '2026-11-09T09:00:00.000Z',
  },
  {
    id: 'banner-1794597443450',
    title: 'Class 5 to 10 MCQ Model Test',
    imageUrl: 'https://res.cloudinary.com/ssg0zi2k/image/upload/f_auto,q_auto,w_1200,c_limit/v1794597381/shikkha_nova/banners/5935-1794597381184.jpg',
    linkUrl: '/quiz',
    displayOrder: 4,
    isActive: true,
    createdAt: '2026-11-13T19:17:23.560Z',
  },
];

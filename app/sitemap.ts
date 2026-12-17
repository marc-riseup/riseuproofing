import type { MetadataRoute } from 'next';
import { getAllServiceSlugs } from '@/lib/data/services';
import { getAllProjectSlugs } from '@/lib/data/projects';
import { getAllServiceAreaSlugs } from '@/lib/data/serviceAreas';
import { GUIDES } from '@/lib/data/guides';
import { BASE_URL } from '@/lib/utils';

// Only emit dates maintained on the content record. Shared build dates misstate freshness.
const PRIMARY_CITY_SLUGS = new Set([
  'san-diego',
  'carmel-valley',
  'tierrasanta',
  'mira-mesa',
  'oceanside',
  'carlsbad',
  'encinitas',
  'leucadia',
  'vista',
  'san-marcos',
  'escondido',
  'poway',
  'scripps-ranch',
  '4s-ranch',
  'la-jolla',
  'del-mar',
  'solana-beach',
  'chula-vista',
  'santee',
  'el-cajon',
  'temecula',
  'murrieta',
  'orange-county',
  'irvine',
  'san-clemente',
  'mission-viejo',
  'anaheim',
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/services`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/roof-financing-san-diego`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/service-area`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/projects`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/reviews`, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${BASE_URL}/about/roof-tear-off-process`, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/careers`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const servicePages: MetadataRoute.Sitemap = getAllServiceSlugs().map((slug) => ({
    url: `${BASE_URL}/services/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const cityPages: MetadataRoute.Sitemap = getAllServiceAreaSlugs().map((slug) => ({
    url: `${BASE_URL}/service-area/${slug}`,
    changeFrequency: 'monthly',
    priority: PRIMARY_CITY_SLUGS.has(slug) ? 0.8 : 0.7,
  }));

  const guidePages: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    lastModified: new Date(guide.updatedAt || guide.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const projectPages: MetadataRoute.Sitemap = getAllProjectSlugs().map((slug) => ({
    url: `${BASE_URL}/projects/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  // Individual job postings are intentionally noindex.
  return [...staticPages, ...servicePages, ...cityPages, ...guidePages, ...projectPages];
}

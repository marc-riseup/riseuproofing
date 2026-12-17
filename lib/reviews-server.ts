import { cache } from 'react';
import { reviews, type EnrichedReview } from '@/lib/data/reviews';
import { summarizeReviews } from './review-summary';

export type { EnrichedReview };
export type ReviewStats = ReturnType<typeof summarizeReviews>;

function getBackendUrl(): string | null {
  return (
    process.env.FASTAPI_BACKEND_URL ||
    (process.env.USE_FASTAPI === 'true' ? 'http://127.0.0.1:8000' : null)
  );
}

function getApiKey(): string {
  // No hard-coded fallback: the key must be supplied via the environment.
  return process.env.RISEUP_API_KEY || '';
}

const fetchPublicReviewsPayload = cache(
  async (): Promise<{ reviews?: EnrichedReview[]; stats?: Partial<ReviewStats> } | null> => {
    const backendUrl = getBackendUrl();
    if (!backendUrl) return null;
    try {
      const res = await fetch(`${backendUrl}/api/reviews/public`, {
        next: { revalidate: 60 },
        headers: { 'x-api-key': getApiKey() },
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('[reviews-server] Backend fetch failed, using static fallback:', err);
    }
    return null;
  },
);

/**
 * Fetch published reviews from FastAPI backend with graceful fallback to curated defaults
 */
export const getPublicReviews = cache(async (): Promise<EnrichedReview[]> => {
  const data = await fetchPublicReviewsPayload();
  // An intentionally empty published collection must stay empty.
  const list = Array.isArray(data?.reviews) ? data.reviews : reviews;
  return list.filter((r) => r && r.author && r.text && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5);
});

export const getReviewStats = cache(async (): Promise<ReviewStats> =>
  summarizeReviews(await getPublicReviews())
);

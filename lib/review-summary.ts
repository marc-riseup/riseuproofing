import type { EnrichedReview } from './data/reviews';
import { GOOGLE_REVIEWS_URL, YELP_REVIEWS_URL } from './utils';

// Summaries describe the reviews actually published on this site. An undated
// import is not a live Google or Yelp profile total.
export function summarizeReviews(list: EnrichedReview[]) {
  const valid = list.filter((r) => Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5);
  const mean = (rows: EnrichedReview[]) =>
    rows.length ? Math.round(10 * rows.reduce((sum, r) => sum + r.rating, 0) / rows.length) / 10 : 0;
  const google = valid.filter((r) => r.source === 'google');
  const yelp = valid.filter((r) => r.source === 'yelp');
  return {
    totalCount: valid.length,
    averageRating: mean(valid),
    googleCount: google.length,
    googleRating: mean(google),
    yelpCount: yelp.length,
    yelpRating: mean(yelp),
    googleUrl: GOOGLE_REVIEWS_URL,
    yelpUrl: YELP_REVIEWS_URL,
  };
}

export function reviewSummary(stats: ReturnType<typeof summarizeReviews>): string {
  return stats.totalCount
    ? `${stats.averageRating.toFixed(1)}/5 from ${stats.totalCount} customer review${stats.totalCount === 1 ? '' : 's'}`
    : 'Customer reviews';
}

export function reviewsForCity(reviews: EnrichedReview[], city: string) {
  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const matches = (s?: string) =>
    !!s && normalize(s).replace(/,?\s+(ca|california)(\s+\d{5})?$/, '') === normalize(city);
  return reviews.filter((r) => matches(r.location) || matches(r.neighborhood));
}

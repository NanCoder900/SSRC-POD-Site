import { useFetcher } from "react-router";
import { useState, useEffect } from "react";
import { Star } from "lucide-react";

type Review = {
  id: string;
  name: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
};

type ReviewStats = {
  average: number;
  count: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
};

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="review-stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        // How "filled" this star is, from 0 (empty) to 1 (full).
        // e.g. value=3.5 -> star 4 is half (0.5), star 5 is empty (0).
        const fillAmount = Math.max(0, Math.min(1, value - (n - 1)));
        const isHalf = fillAmount > 0 && fillAmount < 1;

        return (
          <span key={n} className="star-wrap" style={{ width: size, height: size }}>
            <Star size={size} strokeWidth={1.5} className="star-base" />
            {fillAmount > 0 && (
              <span
                className="star-fill-clip"
                style={{ width: isHalf ? "50%" : "100%" }}
              >
                <Star size={size} strokeWidth={1.5} fill="currentColor" className="star-fill" />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export default function ProductReviews({ reviews, stats }: { reviews: Review[]; stats: ReviewStats }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const submitting = fetcher.state !== "idle";
  const submitted = fetcher.data?.ok === true;

  useEffect(() => {
    if (submitted) {
      setShowForm(false);
      setRating(0);
    }
  }, [submitted]);

  return (
    <div className="product-reviews-section" id="reviews">
      <div className="reviews-header">
        <h2>Customer Reviews</h2>
        {stats.count > 0 ? (
          <div className="reviews-summary">
            <span className="reviews-average-number">{stats.average.toFixed(1)}</span>
            <div>
              <Stars value={stats.average} size={18} />
              <p className="reviews-count">{stats.count} {stats.count === 1 ? "review" : "reviews"}</p>
            </div>
          </div>
        ) : (
          <p className="reviews-count">No reviews yet — be the first to write one.</p>
        )}
        {!showForm && (
          <button className="write-review-btn" onClick={() => setShowForm(true)}>
            Write a Review
          </button>
        )}
      </div>

      {showForm && (
        <fetcher.Form method="post" className="review-form">
          <input type="hidden" name="intent" value="submit_review" />
          {/* Honeypot — hidden from real users via CSS, bots tend to fill every field */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" className="review-honeypot" aria-hidden="true" />

          {fetcher.data && !fetcher.data.ok && (
            <div className="checkout-error">{fetcher.data.error}</div>
          )}

          <div className="review-form-row">
            <label>Your rating</label>
            <div className="rating-picker" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  className="rating-star-btn"
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  aria-pressed={rating === n}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(n)}
                >
                  <Star size={24} strokeWidth={1.5} fill={n <= (hoverRating || rating) ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
            <input type="hidden" name="rating" value={rating} />
          </div>

          <div className="review-form-grid">
            <label className="review-field">
              <span>Name</span>
              <input type="text" name="name" required maxLength={80} />
            </label>
            <label className="review-field">
              <span>Email</span>
              <input type="email" name="email" required />
              <small>Never shown publicly.</small>
            </label>
          </div>

          <label className="review-field">
            <span>Review title (optional)</span>
            <input type="text" name="title" maxLength={120} />
          </label>

          <label className="review-field">
            <span>Your review</span>
            <textarea name="body" required minLength={5} maxLength={3000} rows={4} />
          </label>

          <div className="review-form-actions">
            <button type="button" className="review-cancel-btn" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="review-submit-btn" disabled={submitting || rating === 0}>
              {submitting ? "Submitting…" : "Submit Review"}
            </button>
          </div>
        </fetcher.Form>
      )}

      {submitted && <p className="review-success">Thanks — your review has been posted!</p>}

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review-item">
              <div className="review-item-header">
                <Stars value={r.rating} />
                <span className="review-author">{r.name}</span>
                <span className="review-date">
                  {new Date(r.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                </span>
              </div>
              {r.title && <h4 className="review-item-title">{r.title}</h4>}
              <p className="review-item-body">{r.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
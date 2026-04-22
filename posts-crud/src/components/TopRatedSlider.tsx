import { useState, useEffect } from 'react';
import type { ContentListItem } from '../types/content';
import Stars from './Stars';
import './TopRatedSlider.scss';

interface Props {
  items: ContentListItem[];
  onSelect: (item: ContentListItem) => void;
  onToggleFavorite: (item: ContentListItem) => void;
}

export default function TopRatedSlider({ items, onSelect, onToggleFavorite }: Props) {
  const top = [...items]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= top.length) setIndex(0);
  }, [top.length, index]);

  useEffect(() => {
    if (top.length <= 1) return;
    const id = setInterval(() => {
      setIndex(i => (i + 1) % top.length);
    }, 5000);
    return () => clearInterval(id);
  }, [top.length]);

  if (top.length === 0) return null;

  const current = top[index];

  return (
    <section className="top-slider">
      <div
        className="top-slider__bg"
        style={{ backgroundImage: `url(${current.imageUrl})` }}
      />
      <div className="top-slider__overlay" />

      <div className="top-slider__content">
        <div className="top-slider__eyebrow">
          <span className="top-slider__rank">#{index + 1}</span>
          <span className="top-slider__label">in Top Rated</span>
        </div>

        <h2
          className={`top-slider__title top-slider__title--${
            current.title.length > 30 ? 'long' : current.title.length > 18 ? 'medium' : 'short'
          }`}
        >
          {current.title}
        </h2>

        <div className="top-slider__meta">
          <Stars value={current.rating} size={16} />
          <span className="top-slider__dot-sep" aria-hidden="true">•</span>
          <span className="top-slider__year">{current.releaseYear}</span>
          <span className="top-slider__dot-sep" aria-hidden="true">•</span>
          <span className="top-slider__type">
            {current.type === 'movie' ? 'Movie' : 'Series'}
          </span>
        </div>

        <div className="top-slider__actions">
          <button className="btn btn--primary top-slider__cta" onClick={() => onSelect(current)}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
              <path d="M8 5v14l11-7z"/>
            </svg>
            View Details
          </button>
          <button
            className={`top-slider__fav ${current.isFavorite ? 'top-slider__fav--on' : ''}`}
            onClick={() => onToggleFavorite(current)}
            aria-label={current.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg viewBox="0 0 24 24" fill={current.isFavorite ? 'currentColor' : 'none'}
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="top-slider__dots">
        {top.map((item, i) => (
          <button
            key={item.id}
            className={`top-slider__dot ${i === index ? 'top-slider__dot--active' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

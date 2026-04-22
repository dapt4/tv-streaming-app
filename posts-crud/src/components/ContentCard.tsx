import type { ContentListItem } from '../types/content';
import Stars from './Stars';
import './ContentCard.scss';

interface Props {
  item: ContentListItem;
  onClick: (item: ContentListItem) => void;
  onToggleFavorite?: (item: ContentListItem) => void;
}

export default function ContentCard({ item, onClick, onToggleFavorite }: Props) {
  return (
    <article className="content-card" onClick={() => onClick(item)}>
      <div className="content-card__poster">
        <img
          src={item.imageUrl}
          alt={item.title}
          loading="lazy"
          onError={e => {
            (e.currentTarget as HTMLImageElement).src =
              `https://picsum.photos/seed/${item.id}/300/450`;
          }}
        />
        <div className="content-card__overlay" />
        <span className={`content-card__badge content-card__badge--${item.type}`}>
          {item.type === 'movie' ? 'Movie' : 'Series'}
        </span>
        {onToggleFavorite && (
          <button
            className={`content-card__fav ${item.isFavorite ? 'content-card__fav--on' : ''}`}
            onClick={e => { e.stopPropagation(); onToggleFavorite(item); }}
            aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            title={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg viewBox="0 0 24 24" fill={item.isFavorite ? 'currentColor' : 'none'}
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        )}
      </div>
      <div className="content-card__info">
        <h3 className="content-card__title">{item.title}</h3>
        <div className="content-card__meta">
          <span className="content-card__year">{item.releaseYear}</span>
          <Stars value={item.rating} size={12} />
        </div>
      </div>
    </article>
  );
}

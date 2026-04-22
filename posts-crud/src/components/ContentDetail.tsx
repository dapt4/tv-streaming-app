import type { Content } from '../types/content';
import Stars from './Stars';
import './ContentDetail.scss';

interface Props {
  item: Content;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
  canModerate: boolean;
}

export default function ContentDetail({ item, onEdit, onDelete, onToggleFavorite, canModerate }: Props) {
  return (
    <div className="content-detail">
      <div className="content-detail__poster">
        <img
          src={item.imageUrl}
          alt={item.title}
          onError={e => {
            (e.currentTarget as HTMLImageElement).src =
              `https://picsum.photos/seed/${item.id}/300/450`;
          }}
        />
      </div>

      <div className="content-detail__body">
        <div className="content-detail__meta">
          <span className={`content-detail__badge content-detail__badge--${item.type}`}>
            {item.type === 'movie' ? 'Movie' : 'Series'}
          </span>
          <span className="content-detail__year">{item.releaseYear}</span>
          <Stars value={item.rating} size={18} />
          <button
            className={`content-detail__fav ${item.isFavorite ? 'content-detail__fav--on' : ''}`}
            onClick={onToggleFavorite}
            aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg viewBox="0 0 24 24" fill={item.isFavorite ? 'currentColor' : 'none'}
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {item.isFavorite ? 'Favorited' : 'Favorite'}
          </button>
        </div>

        <h2 className="content-detail__title">{item.title}</h2>
        <p className="content-detail__synopsis">{item.synopsis}</p>

        {item.type === 'series' && item.seasons && item.seasons.length > 0 && (
          <div className="content-detail__seasons">
            <h3 className="content-detail__seasons-title">
              Seasons
              <span className="content-detail__seasons-count">{item.seasons.length}</span>
            </h3>
            <div className="content-detail__seasons-list">
              {item.seasons.map(s => (
                <div key={s.id} className="season-row">
                  <span className="season-row__number">S{s.seasonNumber}</span>
                  <span className="season-row__title">{s.title}</span>
                  <span className="season-row__episodes">{s.episodeCount} eps</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {canModerate && (
          <div className="content-detail__actions">
            <button className="btn btn--secondary" onClick={onEdit}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </button>
            <button className="btn btn--danger" onClick={onDelete}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              </svg>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

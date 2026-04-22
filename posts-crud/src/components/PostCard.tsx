import type { Post } from '../types/post';
import './PostCard.scss';

interface Props {
  post: Post;
  onView: (post: Post) => void;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
  canDelete: boolean;
}

export default function PostCard({ post, onView, onEdit, onDelete, canDelete }: Props) {
  return (
    <article className="post-card" onClick={() => onView(post)}>
      <div className="post-card__id">#{post.id}</div>
      <h3 className="post-card__title">{post.title}</h3>
      <p className="post-card__body">{post.body}</p>
      <div className="post-card__footer">
        {post.owner && <span className="post-card__user">{post.owner} (#{post.userId})</span>}
        <div className="post-card__actions" onClick={e => e.stopPropagation()}>
          <button className="btn-icon btn-icon--view" onClick={() => onView(post)} title="Ver">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
          <button className="btn-icon btn-icon--edit" onClick={() => onEdit(post)} title="Editar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button className="btn-icon btn-icon--delete" onClick={() => onDelete(post)} title="Borrar" disabled={!canDelete}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

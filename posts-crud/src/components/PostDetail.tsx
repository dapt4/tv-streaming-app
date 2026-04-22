import type { Post } from '../types/post';
import './PostDetail.scss';

interface Props {
  post: Post;
  onEdit: () => void;
  onDelete: () => void;
}

export default function PostDetail({ post, onEdit, onDelete }: Props) {
  return (
    <div className="post-detail">
      <div className="post-detail__meta">
        <span className="post-detail__id">#{post.id}</span>
        <span className="post-detail__user">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          User {post.userId}
        </span>
      </div>

      <h2 className="post-detail__title">{post.title}</h2>
      <p className="post-detail__body">{post.body}</p>

      <div className="post-detail__actions">
        <button className="btn btn--secondary" onClick={onEdit}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Editar
        </button>
        <button className="btn btn--danger" onClick={onDelete}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          </svg>
          Borrar
        </button>
      </div>
    </div>
  );
}

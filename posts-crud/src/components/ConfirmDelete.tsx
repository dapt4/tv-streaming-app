import type { ContentListItem } from '../types/content';
import './ConfirmDelete.scss';

interface Props {
  item: ContentListItem;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function ConfirmDelete({ item, onConfirm, onCancel, loading }: Props) {
  return (
    <div className="confirm-delete">
      <div className="confirm-delete__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <p className="confirm-delete__text">
        Are you sure you want to delete <strong>{item.title}</strong>?
      </p>
      <p className="confirm-delete__warning">This action cannot be undone.</p>
      <div className="confirm-delete__actions">
        <button className="btn btn--ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn--danger" onClick={onConfirm} disabled={loading}>
          {loading ? <span className="spinner" /> : 'Delete'}
        </button>
      </div>
    </div>
  );
}

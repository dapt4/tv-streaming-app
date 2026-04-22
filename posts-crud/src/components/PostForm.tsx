import { useState } from 'react';
import type { Post, PostPayload } from '../types/post';
import './PostForm.scss';

interface Props {
  initial?: Post;
  onSubmit: (data: PostPayload) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  showUserId?: boolean;
}

const EMPTY: PostPayload = { userId: 1, title: '', body: '' };

export default function PostForm({ initial, onSubmit, onCancel, loading, showUserId = false }: Props) {
  const [form, setForm] = useState<PostPayload>(
    initial ? { userId: initial.userId, title: initial.title, body: initial.body } : EMPTY
  );

  type FieldErrors = { title?: string; body?: string };
  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.title.trim()) errs.title = 'El título es obligatorio';
    else if (form.title.length < 5) errs.title = 'Mínimo 5 caracteres';
    if (!form.body.trim()) errs.body = 'El contenido es obligatorio';
    else if (form.body.length < 10) errs.body = 'Mínimo 10 caracteres';
    return errs;
  };

  const handleChange = (key: keyof PostPayload, value: string | number) => {
    setForm(f => ({ ...f, [key]: value }));
    if (key === 'title' || key === 'body') {
      setErrors(e => ({ ...e, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    await onSubmit(form);
  };

  return (
    <form className="post-form" onSubmit={handleSubmit} noValidate>
      {showUserId && (
        <div className="post-form__field">
          <label className="post-form__label" htmlFor="userId">User ID</label>
          <input
            id="userId"
            type="number"
            className="post-form__input"
            value={form.userId}
            min={1}
            onChange={e => handleChange('userId', Number(e.target.value))}
          />
        </div>
      )}

      <div className={`post-form__field ${errors.title ? 'post-form__field--error' : ''}`}>
        <label className="post-form__label" htmlFor="title">Título</label>
        <input
          id="title"
          type="text"
          className="post-form__input"
          placeholder="Introduce el título..."
          value={form.title}
          onChange={e => handleChange('title', e.target.value)}
        />
        {errors.title && <span className="post-form__error">{errors.title}</span>}
      </div>

      <div className={`post-form__field ${errors.body ? 'post-form__field--error' : ''}`}>
        <label className="post-form__label" htmlFor="body">Contenido</label>
        <textarea
          id="body"
          className="post-form__textarea"
          placeholder="Escribe el contenido del post..."
          value={form.body}
          rows={5}
          onChange={e => handleChange('body', e.target.value)}
        />
        {errors.body && <span className="post-form__error">{errors.body}</span>}
      </div>

      <div className="post-form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? (
            <span className="spinner" />
          ) : (
            <>
              {initial ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              )}
              {initial ? 'Guardar cambios' : 'Crear post'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

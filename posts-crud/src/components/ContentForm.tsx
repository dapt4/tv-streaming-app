import { useState } from 'react';
import type { ContentPayload, SeasonPayload } from '../types/content';
import './ContentForm.scss';

interface Props {
  initial?: ContentPayload;
  onSubmit: (data: ContentPayload) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const EMPTY: ContentPayload = {
  title: '',
  synopsis: '',
  type: 'movie',
  imageUrl: '',
  releaseYear: new Date().getFullYear(),
  rating: 0,
  seasons: [],
};

const EMPTY_SEASON: SeasonPayload = { seasonNumber: 1, title: '', episodeCount: 8 };

export default function ContentForm({ initial, onSubmit, onCancel, loading }: Props) {
  const [form, setForm] = useState<ContentPayload>(initial ?? EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof ContentPayload>(key: K, value: ContentPayload[K]) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const addSeason = () => {
    const nextNum = (form.seasons?.length ?? 0) + 1;
    setForm(f => ({
      ...f,
      seasons: [...(f.seasons ?? []), { ...EMPTY_SEASON, seasonNumber: nextNum }],
    }));
  };

  const removeSeason = (idx: number) => {
    setForm(f => ({
      ...f,
      seasons: f.seasons?.filter((_, i) => i !== idx),
    }));
  };

  const updateSeason = (idx: number, key: keyof SeasonPayload, value: string | number) => {
    setForm(f => {
      const seasons = [...(f.seasons ?? [])];
      seasons[idx] = { ...seasons[idx], [key]: value };
      return { ...f, seasons };
    });
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.synopsis.trim()) e.synopsis = 'Synopsis is required';
    if (!form.imageUrl.trim()) e.imageUrl = 'Image URL is required';
    if (!form.releaseYear || form.releaseYear < 1888) e.releaseYear = 'Enter a valid year';
    if (form.rating < 0 || form.rating > 5 || Number.isNaN(form.rating)) e.rating = 'Rating must be 0–5';
    if (form.type === 'series' && (!form.seasons || form.seasons.length === 0)) {
      e.seasons = 'Series must have at least one season';
    }
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const payload: ContentPayload = {
      ...form,
      seasons: form.type === 'series' ? (form.seasons ?? []) : undefined,
    };
    await onSubmit(payload);
  };

  return (
    <form className="content-form" onSubmit={handleSubmit} noValidate>
      <div className={`cf-field ${errors.title ? 'cf-field--error' : ''}`}>
        <label className="cf-label" htmlFor="cf-title">Title</label>
        <input id="cf-title" type="text" className="cf-input"
          value={form.title} placeholder="Content title"
          onChange={e => set('title', e.target.value)} />
        {errors.title && <span className="cf-error">{errors.title}</span>}
      </div>

      <div className={`cf-field ${errors.synopsis ? 'cf-field--error' : ''}`}>
        <label className="cf-label" htmlFor="cf-synopsis">Synopsis</label>
        <textarea id="cf-synopsis" className="cf-textarea" rows={4}
          value={form.synopsis} placeholder="Brief description..."
          onChange={e => set('synopsis', e.target.value)} />
        {errors.synopsis && <span className="cf-error">{errors.synopsis}</span>}
      </div>

      <div className="cf-row">
        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-type">Type</label>
          <select id="cf-type" className="cf-select"
            value={form.type}
            onChange={e => set('type', e.target.value as 'movie' | 'series')}>
            <option value="movie">Movie</option>
            <option value="series">Series</option>
          </select>
        </div>

        <div className={`cf-field ${errors.releaseYear ? 'cf-field--error' : ''}`}>
          <label className="cf-label" htmlFor="cf-year">Release Year</label>
          <input id="cf-year" type="number" className="cf-input"
            value={form.releaseYear} min={1888} max={2100}
            onChange={e => set('releaseYear', parseInt(e.target.value) || 0)} />
          {errors.releaseYear && <span className="cf-error">{errors.releaseYear}</span>}
        </div>

        <div className={`cf-field ${errors.rating ? 'cf-field--error' : ''}`}>
          <label className="cf-label" htmlFor="cf-rating">Rating (0–5)</label>
          <input id="cf-rating" type="number" className="cf-input"
            value={form.rating} min={0} max={5} step={0.1}
            onChange={e => set('rating', parseFloat(e.target.value) || 0)} />
          {errors.rating && <span className="cf-error">{errors.rating}</span>}
        </div>
      </div>

      <div className={`cf-field ${errors.imageUrl ? 'cf-field--error' : ''}`}>
        <label className="cf-label" htmlFor="cf-image">Image URL</label>
        <input id="cf-image" type="text" className="cf-input"
          value={form.imageUrl} placeholder="https://..."
          onChange={e => set('imageUrl', e.target.value)} />
        {errors.imageUrl && <span className="cf-error">{errors.imageUrl}</span>}
      </div>

      {form.type === 'series' && (
        <div className="cf-seasons">
          <div className="cf-seasons__header">
            <span className="cf-label">Seasons</span>
            <button type="button" className="btn btn--ghost cf-seasons__add" onClick={addSeason}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Season
            </button>
          </div>
          {errors.seasons && <span className="cf-error">{errors.seasons}</span>}
          <div className="cf-seasons__list">
            {(form.seasons ?? []).map((s, idx) => (
              <div key={idx} className="cf-season-row">
                <div className="cf-field cf-field--sm">
                  <label className="cf-label">Season #</label>
                  <input type="number" className="cf-input" min={1}
                    value={s.seasonNumber}
                    onChange={e => updateSeason(idx, 'seasonNumber', parseInt(e.target.value) || 1)} />
                </div>
                <div className="cf-field cf-field--grow">
                  <label className="cf-label">Title</label>
                  <input type="text" className="cf-input"
                    value={s.title} placeholder="Season title"
                    onChange={e => updateSeason(idx, 'title', e.target.value)} />
                </div>
                <div className="cf-field cf-field--sm">
                  <label className="cf-label">Episodes</label>
                  <input type="number" className="cf-input" min={1}
                    value={s.episodeCount}
                    onChange={e => updateSeason(idx, 'episodeCount', parseInt(e.target.value) || 1)} />
                </div>
                <button type="button" className="cf-season-row__remove"
                  onClick={() => removeSeason(idx)} title="Remove season">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="cf-actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? <span className="spinner" /> : (initial ? 'Save Changes' : 'Create')}
        </button>
      </div>
    </form>
  );
}

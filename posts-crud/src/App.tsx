import { useState, useEffect, useCallback, useRef } from 'react';
import type { Content, ContentListItem, ContentPayload } from './types/content';
import * as api from './api/content';
import * as authApi from './api/auth';
import ContentCard from './components/ContentCard';
import TopRatedSlider from './components/TopRatedSlider';
import SideNav from './components/SideNav';
import ContentDetail from './components/ContentDetail';
import ContentForm from './components/ContentForm';
import ConfirmDelete from './components/ConfirmDelete';
import AuthScreen from './components/AuthScreen';
import SubscribeScreen from './components/SubscribeScreen';
import Modal from './components/Modal';
import ToastContainer, { type ToastData } from './components/Toast';
import './styles/global.scss';
import './App.scss';

type Screen = 'auth' | 'subscribe' | 'catalog';
type ModalMode = 'view' | 'create' | 'edit' | 'delete' | null;
type FilterType = 'all' | 'movie' | 'series' | 'favorites';

let toastSeq = 0;

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => {
    if (!authApi.getToken()) return 'auth';
    if (!authApi.getSubscribed()) return 'subscribe';
    return 'catalog';
  });

  const [username, setUsername] = useState<string | null>(authApi.getUsername());
  const [role, setRole] = useState<string | null>(authApi.getRole());
  const [content, setContent] = useState<ContentListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [selected, setSelected] = useState<ContentListItem | null>(null);
  const [detail, setDetail] = useState<Content | null>(null);
  const [mode, setMode] = useState<ModalMode>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((message: string, type: ToastData['type'] = 'info') => {
    const id = ++toastSeq;
    setToasts(t => [...t, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const loadContent = useCallback((s: string, f: FilterType) => {
    setLoading(true);
    const params: { type?: string; search?: string; favorites?: boolean } = {};
    if (f === 'movie' || f === 'series') params.type = f;
    if (f === 'favorites') params.favorites = true;
    if (s.trim()) params.search = s.trim();
    api.fetchContent(params)
      .then(data => { setContent(data); setLoading(false); })
      .catch(() => { toast('Failed to load content', 'error'); setLoading(false); });
  }, [toast]);

  useEffect(() => {
    if (screen !== 'catalog') return;
    loadContent(search, filter);
  }, [screen, filter, loadContent]);

  useEffect(() => {
    const onExpired = () => {
      authApi.clearSession();
      setUsername(null);
      setRole(null);
      setScreen('auth');
      toast('Session expired, please sign in again', 'error');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [toast]);

  const handleSearch = (val: string) => {
    setSearch(val);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => loadContent(val, filter), 300);
  };

  const handleFilterChange = (f: FilterType) => {
    setFilter(f);
    loadContent(search, f);
  };

  const handleLogout = () => {
    authApi.clearSession();
    setUsername(null);
    setRole(null);
    setScreen('auth');
    setContent([]);
    toast('Signed out', 'info');
  };

  const closeModal = () => { setMode(null); setSelected(null); setDetail(null); };

  const handleCardClick = async (item: ContentListItem) => {
    setSelected(item);
    setMode('view');
    try {
      const full = await api.fetchContentById(item.id);
      setDetail(full);
    } catch {
      toast('Failed to load details', 'error');
    }
  };

  const handleCreate = () => { setSelected(null); setDetail(null); setMode('create'); };

  const handleCreateSubmit = async (data: ContentPayload) => {
    setActionLoading(true);
    try {
      await api.createContent(data);
      loadContent(search, filter);
      toast('Content created', 'success');
      closeModal();
    } catch {
      toast('Failed to create content', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (data: ContentPayload) => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await api.updateContent(selected.id, data);
      loadContent(search, filter);
      toast('Content updated', 'success');
      closeModal();
    } catch {
      toast('Failed to update content', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFavorite = async (item: ContentListItem) => {
    const willFavorite = !item.isFavorite;
    setContent(prev => prev.map(c => c.id === item.id ? { ...c, isFavorite: willFavorite } : c));
    setDetail(d => d && d.id === item.id ? { ...d, isFavorite: willFavorite } : d);
    try {
      if (willFavorite) await api.addFavorite(item.id);
      else await api.removeFavorite(item.id);
      if (filter === 'favorites' && !willFavorite) {
        setContent(prev => prev.filter(c => c.id !== item.id));
      }
    } catch {
      setContent(prev => prev.map(c => c.id === item.id ? { ...c, isFavorite: !willFavorite } : c));
      setDetail(d => d && d.id === item.id ? { ...d, isFavorite: !willFavorite } : d);
      toast('Failed to update favorite', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selected) return;
    setActionLoading(true);
    try {
      await api.deleteContent(selected.id);
      loadContent(search, filter);
      toast('Content deleted', 'success');
      closeModal();
    } catch {
      toast('Failed to delete content', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Screens ──────────────────────────────────────────────────────────────

  if (screen === 'auth') {
    return (
      <>
        <AuthScreen onAuthenticated={(u, r, subscribed) => {
          setUsername(u);
          setRole(r);
          setScreen(subscribed ? 'catalog' : 'subscribe');
        }} />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  if (screen === 'subscribe') {
    return (
      <>
        <SubscribeScreen
          username={username ?? ''}
          onSubscribed={() => setScreen('catalog')}
        />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  // ── Catalog ───────────────────────────────────────────────────────────────

  const isMod = role === 'moderator';

  const detailAsPayload: ContentPayload | undefined = detail
    ? {
        title: detail.title,
        synopsis: detail.synopsis,
        type: detail.type,
        imageUrl: detail.imageUrl,
        releaseYear: detail.releaseYear,
        rating: detail.rating,
        seasons: detail.seasons?.map(s => ({
          seasonNumber: s.seasonNumber,
          title: s.title,
          episodeCount: s.episodeCount,
        })),
      }
    : undefined;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__left">
          <h1 className="app-header__logo">SHOWME</h1>
          <nav className="filter-tabs">
            {(['all', 'movie', 'series', 'favorites'] as FilterType[]).map(f => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'filter-tab--active' : ''}`}
                onClick={() => handleFilterChange(f)}
              >
                {f === 'all' ? 'Home' : f === 'movie' ? 'Movies' : f === 'series' ? 'Series' : 'Favorites'}
              </button>
            ))}
          </nav>
        </div>

        <div className="app-header__right">
          <div className="search-box">
            <svg className="search-box__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-box__input"
              type="text"
              placeholder="Search titles..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
            {search && (
              <button className="search-box__clear" onClick={() => handleSearch('')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          {isMod && (
            <button className="btn btn--primary" onClick={handleCreate}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Content
            </button>
          )}

          <div className="app-user">
            <span className="app-user__name">{username}</span>
            {isMod && <span className="app-user__role">Moderator</span>}
            <button className="btn btn--ghost app-user__logout" onClick={handleLogout} title="Sign out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {loading ? (
          <div className="app-loading">
            <div className="loader" />
            <p>Loading…</p>
          </div>
        ) : content.length === 0 ? (
          <div className="app-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p>No content found</p>
            {(search || filter !== 'all') && (
              <button className="btn btn--ghost" onClick={() => { handleSearch(''); handleFilterChange('all'); }}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {!search.trim() && filter === 'all' && (
              <TopRatedSlider
                items={content}
                onSelect={handleCardClick}
                onToggleFavorite={handleToggleFavorite}
              />
            )}
            <div className="content-grid">
              {content.map(item => (
                <ContentCard
                  key={item.id}
                  item={item}
                  onClick={handleCardClick}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {mode === 'view' && selected && (
        <Modal title={detail?.title ?? selected.title} onClose={closeModal} size="lg">
          {detail ? (
            <ContentDetail
              item={detail}
              onEdit={() => setMode('edit')}
              onDelete={() => setMode('delete')}
              onToggleFavorite={() => handleToggleFavorite(detail)}
              canModerate={isMod}
            />
          ) : (
            <div className="app-loading"><div className="loader" /></div>
          )}
        </Modal>
      )}

      {mode === 'create' && (
        <Modal title="Add Content" onClose={closeModal} size="md">
          <ContentForm onSubmit={handleCreateSubmit} onCancel={closeModal} loading={actionLoading} />
        </Modal>
      )}

      {mode === 'edit' && selected && detailAsPayload && (
        <Modal title="Edit Content" onClose={closeModal} size="md">
          <ContentForm
            initial={detailAsPayload}
            onSubmit={handleEditSubmit}
            onCancel={closeModal}
            loading={actionLoading}
          />
        </Modal>
      )}

      {mode === 'delete' && selected && (
        <Modal title="Confirm Delete" onClose={closeModal} size="sm">
          <ConfirmDelete
            item={selected}
            onConfirm={handleDeleteConfirm}
            onCancel={closeModal}
            loading={actionLoading}
          />
        </Modal>
      )}

      <SideNav
        filter={filter}
        canModerate={isMod}
        onFilterChange={handleFilterChange}
        onSearchFocus={() => setSearchOpen(true)}
        onFavorites={() => handleFilterChange('favorites')}
        onCreate={handleCreate}
        onLogout={handleLogout}
      />

      {searchOpen && (
        <Modal title="Search" onClose={() => setSearchOpen(false)} size="sm">
          <div className="search-modal">
            <svg className="search-modal__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              autoFocus
              className="search-modal__input"
              type="text"
              placeholder="Search titles..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
            />
          </div>
        </Modal>
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

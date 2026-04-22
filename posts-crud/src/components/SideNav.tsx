import './SideNav.scss';

type FilterType = 'all' | 'movie' | 'series' | 'favorites';

interface Props {
  filter: FilterType;
  canModerate: boolean;
  onFilterChange: (f: FilterType) => void;
  onSearchFocus: () => void;
  onFavorites: () => void;
  onCreate: () => void;
  onLogout: () => void;
}

export default function SideNav({
  filter,
  canModerate,
  onFilterChange,
  onSearchFocus,
  onFavorites,
  onCreate,
  onLogout,
}: Props) {
  return (
    <nav className="side-nav" aria-label="Primary">
      <button
        className={`side-nav__btn ${filter === 'all' ? 'side-nav__btn--active' : ''}`}
        onClick={() => onFilterChange('all')}
        aria-label="Home"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9.5 12 3l9 6.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V9.5z"/>
        </svg>
        <span>Home</span>
      </button>

      <button
        className={`side-nav__btn ${filter === 'movie' ? 'side-nav__btn--active' : ''}`}
        onClick={() => onFilterChange('movie')}
        aria-label="Movies"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2"/>
          <path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>
        </svg>
        <span>Movies</span>
      </button>

      <button
        className={`side-nav__btn ${filter === 'series' ? 'side-nav__btn--active' : ''}`}
        onClick={() => onFilterChange('series')}
        aria-label="Series"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="20" height="13" rx="2"/>
          <path d="M8 2l4 4 4-4"/>
        </svg>
        <span>Series</span>
      </button>

      <button
        className="side-nav__btn"
        onClick={onSearchFocus}
        aria-label="Search"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>Search</span>
      </button>

      <button
        className={`side-nav__btn ${filter === 'favorites' ? 'side-nav__btn--active' : ''}`}
        onClick={onFavorites}
        aria-label="Favorites"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span>Favs</span>
      </button>

      {canModerate && (
        <button
          className="side-nav__btn side-nav__btn--accent"
          onClick={onCreate}
          aria-label="Add content"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span>Add</span>
        </button>
      )}

      <button
        className="side-nav__btn side-nav__btn--bottom"
        onClick={onLogout}
        aria-label="Sign out"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        <span>Exit</span>
      </button>
    </nav>
  );
}

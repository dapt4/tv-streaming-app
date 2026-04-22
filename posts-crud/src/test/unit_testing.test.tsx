import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ContentCard from '../components/ContentCard';
import type { ContentListItem } from '../types/content';

const mockItem: ContentListItem = {
  id: 42,
  title: 'Dark Tides',
  type: 'series',
  imageUrl: 'https://picsum.photos/seed/dark-tides/300/450',
  releaseYear: 2022,
  rating: 4.3,
  isFavorite: false,
};
const noop = () => {};

describe('ContentCard — unit testing', () => {
  it('renders title and year', () => {
    render(<ContentCard item={mockItem} onClick={noop} />);
    expect(screen.getByText('Dark Tides')).toBeTruthy();
    expect(screen.getByText('2022')).toBeTruthy();
  });

  it('renders type badge for series', () => {
    render(<ContentCard item={mockItem} onClick={noop} />);
    expect(screen.getByText('Series')).toBeTruthy();
  });

  it('renders type badge for movie', () => {
    const movie: ContentListItem = { ...mockItem, id: 1, type: 'movie', title: 'The Matrix' };
    render(<ContentCard item={movie} onClick={noop} />);
    expect(screen.getByText('Movie')).toBeTruthy();
  });

  it('calls onClick when card is clicked', () => {
    const onClick = vi.fn();
    render(<ContentCard item={mockItem} onClick={onClick} />);
    fireEvent.click(screen.getByRole('article'));
    expect(onClick).toHaveBeenCalledWith(mockItem);
  });
});

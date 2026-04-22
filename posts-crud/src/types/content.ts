export interface Season {
  id: number;
  seasonNumber: number;
  title: string;
  episodeCount: number;
}

export interface ContentListItem {
  id: number;
  title: string;
  type: 'movie' | 'series';
  imageUrl: string;
  releaseYear: number;
  rating: number;
  isFavorite: boolean;
}

export interface Content extends ContentListItem {
  synopsis: string;
  seasons?: Season[];
}

export interface ContentPayload {
  title: string;
  synopsis: string;
  type: 'movie' | 'series';
  imageUrl: string;
  releaseYear: number;
  rating: number;
  seasons?: SeasonPayload[];
}

export interface SeasonPayload {
  seasonNumber: number;
  title: string;
  episodeCount: number;
}

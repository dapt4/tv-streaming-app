import type { Content, ContentListItem, ContentPayload } from '../types/content';
import { getToken, clearSession } from './auth';

const BASE_URL = 'http://localhost:5000';

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

async function handle(res: Response, errorMsg: string) {
  if (res.status === 401) {
    clearSession();
    window.dispatchEvent(new Event('auth:expired'));
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || errorMsg);
  }
  return res;
}

export async function fetchContent(params?: {
  type?: string;
  search?: string;
  favorites?: boolean;
}): Promise<ContentListItem[]> {
  const qs = new URLSearchParams();
  if (params?.type) qs.set('type', params.type);
  if (params?.search) qs.set('search', params.search);
  if (params?.favorites) qs.set('favorites', '1');
  const url = `${BASE_URL}/content${qs.toString() ? '?' + qs.toString() : ''}`;
  const res = await fetch(url, { headers: authHeaders() });
  await handle(res, 'Error fetching content');
  return res.json();
}

export async function addFavorite(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/content/${id}/favorite`, {
    method: 'POST',
    headers: authHeaders(),
  });
  await handle(res, 'Error adding favorite');
}

export async function removeFavorite(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/content/${id}/favorite`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  await handle(res, 'Error removing favorite');
}

export async function fetchContentById(id: number): Promise<Content> {
  const res = await fetch(`${BASE_URL}/content/${id}`, { headers: authHeaders() });
  await handle(res, `Error fetching content ${id}`);
  return res.json();
}

export async function createContent(payload: ContentPayload): Promise<Content> {
  const res = await fetch(`${BASE_URL}/content`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  await handle(res, 'Error creating content');
  return res.json();
}

export async function updateContent(id: number, payload: ContentPayload): Promise<Content> {
  const res = await fetch(`${BASE_URL}/content/${id}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  await handle(res, `Error updating content ${id}`);
  return res.json();
}

export async function deleteContent(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/content/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  await handle(res, `Error deleting content ${id}`);
}

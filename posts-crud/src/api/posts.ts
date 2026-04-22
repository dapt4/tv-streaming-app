import type { Post, PostPayload, PostPatch } from '../types/post';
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
    throw new Error('Sesión expirada');
  }
  if (!res.ok) throw new Error(errorMsg);
  return res;
}

export async function fetchPosts(): Promise<Post[]> {
  const res = await fetch(`${BASE_URL}/posts`, { headers: authHeaders() });
  await handle(res, 'Error fetching posts');
  return res.json();
}

export async function fetchPost(id: number): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, { headers: authHeaders() });
  await handle(res, `Error fetching post ${id}`);
  return res.json();
}

export async function createPost(payload: PostPayload): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  await handle(res, 'Error creating post');
  return res.json();
}

export async function updatePost(id: number, payload: PostPayload): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ id, ...payload }),
  });
  await handle(res, `Error updating post ${id}`);
  return res.json();
}

export async function patchPost(id: number, payload: PostPatch): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  await handle(res, `Error patching post ${id}`);
  return res.json();
}

export async function deletePost(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  await handle(res, `Error deleting post ${id}`);
}

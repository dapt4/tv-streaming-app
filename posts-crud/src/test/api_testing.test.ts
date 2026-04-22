import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchPosts, fetchPost, createPost, updatePost, patchPost, deletePost } from '../api/posts';

const BASE_URL = 'http://localhost:5000';
const mockPost = { id: 1, userId: 1, title: 'Test title', body: 'Test body content' };

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('fetchPosts', () => {
  it('returns list of posts on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([mockPost]), { status: 200 })
    );
    const result = await fetchPosts();
    expect(result).toEqual([mockPost]);
    expect(fetch).toHaveBeenCalledWith(`${BASE_URL}/posts`, expect.any(Object));
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(fetchPosts()).rejects.toThrow('Error fetching posts');
  });
});

describe('fetchPost', () => {
  it('returns a single post', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockPost), { status: 200 })
    );
    const result = await fetchPost(1);
    expect(result).toEqual(mockPost);
    expect(fetch).toHaveBeenCalledWith(`${BASE_URL}/posts/1`, expect.any(Object));
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 404 }));
    await expect(fetchPost(99)).rejects.toThrow('Error fetching post 99');
  });
});

describe('createPost', () => {
  it('sends POST and returns created post', async () => {
    const payload = { userId: 1, title: 'New post', body: 'New body' };
    const created = { ...payload, id: 101 };
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(created), { status: 201 })
    );
    const result = await createPost(payload);
    expect(result).toEqual(created);
    expect(fetch).toHaveBeenCalledWith(
      `${BASE_URL}/posts`,
      expect.objectContaining({ method: 'POST', body: JSON.stringify(payload) })
    );
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(createPost({ userId: 1, title: 'x', body: 'x' })).rejects.toThrow('Error creating post');
  });
});

describe('updatePost', () => {
  it('sends PUT with id in body and returns updated post', async () => {
    const payload = { userId: 1, title: 'Updated', body: 'Updated body' };
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ...payload, id: 1 }), { status: 200 })
    );
    const result = await updatePost(1, payload);
    expect(result.title).toBe('Updated');
    expect(fetch).toHaveBeenCalledWith(
      `${BASE_URL}/posts/1`,
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ id: 1, ...payload }),
      })
    );
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(updatePost(1, { userId: 1, title: 'x', body: 'x' })).rejects.toThrow('Error updating post 1');
  });
});

describe('patchPost', () => {
  it('sends PATCH with partial payload', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ...mockPost, title: 'Patched' }), { status: 200 })
    );
    const result = await patchPost(1, { title: 'Patched' });
    expect(result.title).toBe('Patched');
    expect(fetch).toHaveBeenCalledWith(
      `${BASE_URL}/posts/1`,
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ title: 'Patched' }) })
    );
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(patchPost(1, { title: 'x' })).rejects.toThrow('Error patching post 1');
  });
});

describe('deletePost', () => {
  it('sends DELETE request', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
    await expect(deletePost(1)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith(
      `${BASE_URL}/posts/1`,
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('throws on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(deletePost(1)).rejects.toThrow('Error deleting post 1');
  });
});

// src/services/api.js
const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Public posts
export async function fetchPosts() {
  const res = await fetch(`${API_BASE}/posts`);
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}

export async function fetchPost(id) {
  const res = await fetch(`${API_BASE}/posts/${id}`);
  if (!res.ok) throw new Error('Failed to fetch post');
  return res.json();
}

// Admin login
export async function adminLogin(password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json(); // { token }
}

// Create a post
export async function createPost(post, token) {
  const res = await fetch(`${API_BASE}/admin/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(post)
  });
  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

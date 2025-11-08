import { create } from 'zustand';
import { nanoid } from 'nanoid/non-secure';
import { loadPosts, savePosts } from '../utils/storage';

export const usePosts = create((set, get) => ({
  posts: [] as any[],
  lastFetchedAt: 0,
  init: async () => {
    const data = await loadPosts();
    set({ posts: data, lastFetchedAt: Date.now() });
  },
  add: async (p:any) => {
    const item = { ...p, id: nanoid(), createdAt: Date.now(), updatedAt: Date.now() };
    const posts = [item, ...get().posts];
    set({ posts }); await savePosts(posts);
  },
  update: async (id:any, patch:any) => {
    const posts = get().posts.map(p => p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p);
    set({ posts }); await savePosts(posts);
  },
  remove: async (id:any) => {
    const posts = get().posts.filter(p => p.id !== id);
    set({ posts }); await savePosts(posts);
  },
  refresh: async () => {
    const data = await loadPosts();
    set({ posts: data, lastFetchedAt: Date.now() });
  }
}));

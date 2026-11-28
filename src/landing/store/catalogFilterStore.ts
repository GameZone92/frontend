import { create } from 'zustand';
import type { Category } from '../data/catalog';

/**
 * Catalogue category filter. Lives outside the landing content so the sidebar
 * (part of the shared site layout) can set it from any route.
 */
interface CatalogFilterState {
  category: Category;
  setCategory: (category: Category) => void;
}

export const useCatalogFilterStore = create<CatalogFilterState>((set) => ({
  category: 'All games',
  setCategory: (category) => set({ category }),
}));

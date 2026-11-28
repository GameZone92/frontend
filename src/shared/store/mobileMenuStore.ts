import { create } from 'zustand';

interface MobileMenuState {
  open: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
}

/** Open state of the mobile navigation drawer (driven by the bottom tabs). */
export const useMobileMenuStore = create<MobileMenuState>()((set) => ({
  open: false,
  openMenu: () => set({ open: true }),
  closeMenu: () => set({ open: false }),
  toggleMenu: () => set((s) => ({ open: !s.open })),
}));

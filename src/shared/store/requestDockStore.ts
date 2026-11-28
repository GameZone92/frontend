import { create } from 'zustand';

interface RequestDockState {
  open: boolean;
  initialGameIds: string[] | null;

  openWithIds: (ids?: string[]) => void;
  close: () => void;
}

export const useRequestDockStore = create<RequestDockState>((set) => ({
  open: false,
  initialGameIds: null,

  openWithIds: (ids) =>
    set({
      open: true,
      initialGameIds: ids && ids.length > 0 ? [...ids] : null,
    }),
  close: () =>
    set({
      open: false,
      initialGameIds: null,
    }),
}));

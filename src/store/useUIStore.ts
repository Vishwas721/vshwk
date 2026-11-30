import { create } from "zustand";

interface UIState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  openSidebar: () => void;
  closeSidebar: () => void;

  isAppLoaded: boolean;
  /** True once the loader / page curtain starts uncovering the page: entrances play then */
  isPageReady: boolean;
  setPageReady: (ready: boolean) => void;
  /** True when the current page was reached through the page curtain */
  curtainArrival: boolean;
  setCurtainArrival: (v: boolean) => void;
  setAppLoaded: (loaded?: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  openSidebar: () => set({ isSidebarOpen: true }),
  closeSidebar: () => set({ isSidebarOpen: false }),

  isAppLoaded: false,
  isPageReady: false,
  setPageReady: (ready) => set({ isPageReady: ready }),
  curtainArrival: false,
  setCurtainArrival: (v) => set({ curtainArrival: v }),
  setAppLoaded: (loaded = true) => set({ isAppLoaded: loaded }),
}));

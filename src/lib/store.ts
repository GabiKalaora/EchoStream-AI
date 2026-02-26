import { create } from "zustand";
import { AppState, Platform, PLATFORMS, OutputMode } from "./types";

const initialState = {
  inputContent: "",
  sourceType: "text" as const,
  sourceUrl: "",
  selectedPlatforms: ["linkedin", "twitter_thread", "instagram"] as Platform[],
  outputMode: "text" as OutputMode,
  transformations: [],
  isLoading: false,
  error: null,
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,

  setInputContent: (content) => set({ inputContent: content }),

  setSourceType: (type) => set({ sourceType: type, sourceUrl: "" }),

  setSourceUrl: (url) => set({ sourceUrl: url }),

  togglePlatform: (platform) =>
    set((state) => ({
      selectedPlatforms: state.selectedPlatforms.includes(platform)
        ? state.selectedPlatforms.filter((p) => p !== platform)
        : [...state.selectedPlatforms, platform],
    })),

  selectAllPlatforms: () =>
    set({ selectedPlatforms: PLATFORMS.map((p) => p.id) }),

  clearPlatforms: () => set({ selectedPlatforms: [] }),

  setOutputMode: (mode) => set({ outputMode: mode }),

  setTransformations: (transformations) => set({ transformations }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));

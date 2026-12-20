
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark";

export interface ThemeState {
  mode: ThemeMode;
}

// Start deterministically on SSR & initial client render to avoid hydration mismatch.
// ThemeSync hydrates the persisted/system theme before first paint.
const initialState: ThemeState = {
  mode: "light",
};

const persistTheme = (mode: ThemeMode) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("theme", mode);
  } catch {
    // ignore in environments without localStorage
  }
};

export const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
      persistTheme(state.mode);
    },

    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      persistTheme(state.mode);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;

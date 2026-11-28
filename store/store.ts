import { configureStore } from "@reduxjs/toolkit";
import themeReducer from "./themeSlice";

export const makeStore = () => {
  // Next.js 16 detects Math.random() during SSR/prerender of Redux action types.
  // Use deterministic generator during SSR prerender to avoid prerender errors.
  const isServer = typeof window === "undefined";
  const originalRandom = Math.random;

  if (isServer) {
    let seed = 0.123456789;
    Math.random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }

  try {
    return configureStore({
      reducer: {
        theme: themeReducer,
      },
    });
  } finally {
    if (isServer) {
      Math.random = originalRandom;
    }
  }
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

"use client";

import { useState, useEffect } from "react";
import { Provider } from "react-redux";
import { Toaster } from "sonner";
import Scale from "@/components/Scale";
import { makeStore } from "./store";
import { setTheme } from "./themeSlice";
import { useAppDispatch, useAppSelector } from "./hooks";

function ThemeSync() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);

  // Initialize theme from localStorage or system preference on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
      if (savedTheme === "dark" || savedTheme === "light") {
        dispatch(setTheme(savedTheme));
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        dispatch(setTheme("dark"));
      }
    } catch {
      // ignore in environments without localStorage
    }
  }, [dispatch]);

  // Apply dark class and data-theme to document root and body, and persist in localStorage
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (mode === "dark") {
      root.classList.add("dark");
      body?.classList.add("dark");
    } else {
      root.classList.remove("dark");
      body?.classList.remove("dark");
    }
    root.setAttribute("data-theme", mode);
    body?.setAttribute("data-theme", mode);

    try {
      localStorage.setItem("theme", mode);
    } catch {
      // ignore
    }
  }, [mode]);

  return null;
}

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <ThemeSync />
      <Scale />
      <Toaster position="top-right" richColors />
      {children}
    </Provider>
  );
}

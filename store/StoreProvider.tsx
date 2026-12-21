"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Provider } from "react-redux";
import { Toaster } from "sonner";
import Scale from "@/components/layout/Scale";
import { makeStore } from "./store";
import { setTheme, type ThemeMode } from "./themeSlice";
import { useAppDispatch, useAppSelector } from "./hooks";

const THEME_TRANSITION_MS = 240;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

let activeViewTransition: ViewTransition | null = null;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

function applyThemeDom(mode: ThemeMode) {
  const isDark = mode === "dark";
  const root = document.documentElement;
  const body = document.body;

  root.classList.toggle("dark", isDark);
  root.setAttribute("data-theme", mode);
  root.style.colorScheme = mode;

  if (body) {
    body.classList.toggle("dark", isDark);
    body.setAttribute("data-theme", mode);
  }
}

export function switchThemeWithSync(applyUpdate: () => void) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    applyUpdate();
    return;
  }

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (fallbackTimer) {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }

  if (activeViewTransition) {
    try {
      activeViewTransition.skipTransition();
    } catch {
      // ignore if already finished or aborted
    }
    activeViewTransition = null;
  }

  if (prefersReducedMotion) {
    root.classList.add("theme-disable-transitions");
    flushSync(applyUpdate);
    void root.offsetHeight;
    requestAnimationFrame(() => {
      root.classList.remove("theme-disable-transitions");
    });
    return;
  }

  // Primary path: GPU-composited full-viewport cross-fade keeps every color,
  // border, shadow, gradient, backdrop-blur, SVG, canvas, modal, and dynamic
  // element in exact simultaneous lockstep.
  if (typeof document.startViewTransition === "function") {
    root.classList.add("theme-disable-transitions");

    try {
      const transition = document.startViewTransition(() => {
        flushSync(applyUpdate);
        void root.offsetHeight;
      });
      activeViewTransition = transition;

      const cleanup = () => {
        if (activeViewTransition === transition) {
          activeViewTransition = null;
          root.classList.remove("theme-disable-transitions");
        }
      };

      transition.finished.then(cleanup, cleanup);
      return;
    } catch {
      activeViewTransition = null;
      root.classList.remove("theme-disable-transitions");
    }
  }

  // Fallback path: single synchronized CSS transition with 0ms delay across
  // all theme-related properties.
  root.classList.add("theme-transition");
  void root.offsetHeight;
  flushSync(applyUpdate);
  fallbackTimer = setTimeout(() => {
    root.classList.remove("theme-transition");
    fallbackTimer = null;
  }, THEME_TRANSITION_MS + 40);
}

function ThemeSync() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);
  const initialModeRef = useRef<ThemeMode>(mode);
  const hasHydratedRef = useRef(false);

  // Sync Redux state from persisted theme or system preference before paint
  useIsomorphicLayoutEffect(() => {
    let initialMode: ThemeMode = document.documentElement.classList.contains(
      "dark",
    )
      ? "dark"
      : "light";

    try {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        initialMode = savedTheme;
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        initialMode = "dark";
      }
    } catch {
      // ignore in environments without localStorage
    }

    applyThemeDom(initialMode);
    hasHydratedRef.current = true;

    if (initialMode !== initialModeRef.current) {
      dispatch(setTheme(initialMode));
    }
  }, [dispatch]);

  // Keep DOM root, body, color-scheme, and localStorage synchronized
  useIsomorphicLayoutEffect(() => {
    if (!hasHydratedRef.current) return;

    applyThemeDom(mode);

    try {
      localStorage.setItem("theme", mode);
    } catch {
      // ignore
    }
  }, [mode]);

  return null;
}

function ThemedToaster() {
  const mode = useAppSelector((state) => state.theme.mode);
  return <Toaster position="top-right" richColors theme={mode} />;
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
      <ThemedToaster />
      {children}
    </Provider>
  );
}

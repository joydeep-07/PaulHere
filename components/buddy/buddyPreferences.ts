"use client";

export type BuddySoundPreference = "on" | "off";

export const SOUND_PREF_KEY = "buddy:sound-preference";

export function getSavedSoundPreference(): BuddySoundPreference | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(SOUND_PREF_KEY);
    if (val === "on" || val === "off") return val;
    return null;
  } catch {
    return null;
  }
}

export function saveSoundPreference(pref: BuddySoundPreference): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, pref);
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

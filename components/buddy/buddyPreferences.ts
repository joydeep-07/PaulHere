"use client";

export type BuddySoundPreference = "on" | "off";

export const SOUND_PREF_KEY = "buddy:sound-preference";
export const VOICE_LIMIT_KEY = "buddy:voice-limit-exhausted:cartesia";
const VOICE_LIMIT_TTL_MS = 15 * 60 * 1000;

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

export function isVoiceLimitPersisted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(VOICE_LIMIT_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts) || Date.now() - ts > VOICE_LIMIT_TTL_MS) {
      window.localStorage.removeItem(VOICE_LIMIT_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function saveVoiceLimitState(exhausted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (exhausted) {
      window.localStorage.setItem(VOICE_LIMIT_KEY, String(Date.now()));
    } else {
      window.localStorage.removeItem(VOICE_LIMIT_KEY);
    }
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

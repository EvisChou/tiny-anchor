import { seedState } from "./data";
import type { TinyAnchorState } from "./types";

/**
 * Data layer boundary.
 *
 * Today the app is local-first: state lives in the browser so the demo works
 * with no sign-up. When account sync is added on AWS Amplify (built-in email
 * sign-in + managed Postgres), implement this same interface against the
 * Amplify backend and swap the export below — the UI does not change.
 */
export interface TinyAnchorStore {
  load(): TinyAnchorState;
  save(state: TinyAnchorState): void;
  reset(): TinyAnchorState;
}

const STORAGE_KEY = "tiny-anchor-v1";

class LocalStore implements TinyAnchorStore {
  load(): TinyAnchorState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TinyAnchorState;
        if (parsed && Array.isArray(parsed.records) && Array.isArray(parsed.anchors)) {
          return parsed;
        }
      }
    } catch {
      // storage unavailable: fall through to seed
    }
    return seedState();
  }

  save(state: TinyAnchorState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore: the session still works in memory
    }
  }

  reset(): TinyAnchorState {
    const fresh = seedState();
    this.save(fresh);
    return fresh;
  }
}

export const store: TinyAnchorStore = new LocalStore();

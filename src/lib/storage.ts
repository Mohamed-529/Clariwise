import type { BriefAnalysis } from "./types";

const DB_NAME = "clariwise_local_v1";
const STORE_NAME = "briefs";
const DB_VERSION = 1;
const LS_FALLBACK_KEY = "clariwise_fallback_v1";

export interface StorageLoadResult {
  briefs: BriefAnalysis[];
  corruptedCount: number;
  backend: "indexeddb" | "localstorage" | "memory";
  warning: string | null;
}

export function isValidBriefAnalysis(value: unknown): value is BriefAnalysis {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.id === "string" &&
    typeof obj.createdAt === "string" &&
    typeof obj.projectTitle === "string" &&
    typeof obj.originalText === "string" &&
    Array.isArray(obj.items) &&
    Array.isArray(obj.conflicts) &&
    Array.isArray(obj.questions) &&
    Array.isArray(obj.guardrails) &&
    Array.isArray(obj.clientReplyLog)
  );
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function saveLocalStorageFallback(brief: BriefAnalysis): boolean {
  try {
    if (typeof localStorage === "undefined") return false;
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown[]) : [];
    const valid = Array.isArray(parsed) ? parsed.filter(isValidBriefAnalysis) : [];
    const next = [brief, ...valid.filter((b) => b.id !== brief.id)].slice(0, 20);
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

function loadLocalStorageFallback(): StorageLoadResult {
  try {
    if (typeof localStorage === "undefined") {
      return {
        briefs: [],
        corruptedCount: 0,
        backend: "memory",
        warning: "Browser storage is unavailable. Edits will not persist after reload.",
      };
    }
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) {
      return {
        briefs: [],
        corruptedCount: 0,
        backend: "localstorage",
        warning: "IndexedDB unavailable — using localStorage fallback.",
      };
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return {
        briefs: [],
        corruptedCount: 1,
        backend: "localstorage",
        warning: "Corrupted local storage record skipped to protect your session.",
      };
    }
    const valid = parsed.filter(isValidBriefAnalysis);
    const corruptedCount = parsed.length - valid.length;
    valid.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      briefs: valid,
      corruptedCount,
      backend: "localstorage",
      warning:
        corruptedCount > 0
          ? `${corruptedCount} corrupted saved record(s) skipped.`
          : "IndexedDB unavailable — using localStorage fallback.",
    };
  } catch {
    return {
      briefs: [],
      corruptedCount: 1,
      backend: "memory",
      warning: "Local storage could not be read; starting with a clean session.",
    };
  }
}

let writeQueue: Promise<unknown> = Promise.resolve();

export async function saveBriefLocal(
  brief: BriefAnalysis
): Promise<{ ok: boolean; warning: string | null }> {
  const run = async (): Promise<{ ok: boolean; warning: string | null }> => {
    try {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(brief);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return { ok: true, warning: null };
    } catch {
      const savedFallback = saveLocalStorageFallback(brief);
      return {
        ok: savedFallback,
        warning: savedFallback
          ? "IndexedDB unavailable — saved to localStorage fallback."
          : "Browser storage is unavailable. Copy your brief before closing this tab.",
      };
    }
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => {});
  return next;
}

export async function loadAllBriefsLocalSafe(): Promise<StorageLoadResult> {
  try {
    const db = await openDb();
    const rawList = await new Promise<unknown[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as unknown[]) || []);
      req.onerror = () => reject(req.error);
    });
    const valid = rawList.filter(isValidBriefAnalysis);
    const corruptedCount = rawList.length - valid.length;
    valid.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      briefs: valid,
      corruptedCount,
      backend: "indexeddb",
      warning:
        corruptedCount > 0
          ? `Skipped ${corruptedCount} corrupted local record(s) without losing valid briefs.`
          : null,
    };
  } catch {
    return loadLocalStorageFallback();
  }
}

export async function loadAllBriefsLocal(): Promise<BriefAnalysis[]> {
  const res = await loadAllBriefsLocalSafe();
  return res.briefs;
}

export async function deleteAllLocalBriefs(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore if IndexedDB unavailable
  }
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(LS_FALLBACK_KEY);
    }
  } catch {
    // ignore
  }
}

export async function computeFingerprint(payload: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(payload);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
  }
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash * 31 + payload.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

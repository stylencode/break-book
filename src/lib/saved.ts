// Saved moves and notes live in localStorage for now, so the app works
// signed out and offline. They sync to Firestore per user in a later step.
type Listener = () => void;

function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<Listener>();
  let cache: { raw: string | null; value: T } | null = null;
  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    const raw = localStorage.getItem(key);
    if (!cache || cache.raw !== raw) cache = { raw, value: raw ? (JSON.parse(raw) as T) : fallback };
    return cache.value;
  };
  const write = (value: T) => {
    localStorage.setItem(key, JSON.stringify(value));
    listeners.forEach((l) => l());
  };
  const subscribe = (l: Listener) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => e.key === key && l();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };
  return { read, write, subscribe };
}

const saved = createStore<string[]>("bb-saved", []);
export const savedStore = {
  subscribe: saved.subscribe,
  all: saved.read,
  has: (slug: string) => saved.read().includes(slug),
  toggle: (slug: string) => {
    const cur = saved.read();
    saved.write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur]);
  },
};

export type Note = { id: string; body: string; createdAt: number };
const notes = createStore<Note[]>("bb-notes", []);
export const notesStore = {
  subscribe: notes.subscribe,
  all: notes.read,
  add: (body: string) => notes.write([{ id: crypto.randomUUID(), body, createdAt: Date.now() }, ...notes.read()]),
  remove: (id: string) => notes.write(notes.read().filter((n) => n.id !== id)),
};

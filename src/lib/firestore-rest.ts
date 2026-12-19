import "server-only";

// Reads a public Firestore collection over the REST API. The public site only
// reads, so a plain fetch is lighter than loading the Firestore SDK on the server.
// Returns null when Firestore isn't set up yet, isn't reachable, or is empty,
// so callers can fall back to the content files in the repo.

type Value =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { arrayValue: { values?: Value[] } }
  | { mapValue: { fields?: Record<string, Value> } };

function decode(v: Value): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values ?? []).map(decode);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields ?? {});
  return null;
}

const decodeFields = (fields: Record<string, Value>) =>
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));

const host = () => (process.env.NEXT_PUBLIC_USE_EMULATORS === "1" ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com");
const root = () => `${host()}/v1/projects/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/databases/(default)/documents`;

/**
 * True once content has been imported in the admin (the import writes
 * site/content). Until then the public site uses the files in the repo.
 */
async function contentImported(): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return false;
  try {
    return (await fetch(`${root()}/site/content`)).ok;
  } catch {
    return false;
  }
}

/**
 * Reads the Published documents of a collection. Returns null when content
 * hasn't been imported into Firestore yet, or Firestore can't be reached,
 * so callers fall back to the content files in the repo.
 */
export async function readPublished(name: string): Promise<Record<string, unknown>[] | null> {
  if (!(await contentImported())) return null;
  try {
    const res = await fetch(`${root()}:runQuery`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: name }],
          where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "Published" } } },
        },
      }),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as { document?: { name: string; fields?: Record<string, Value> } }[];
    return rows.flatMap((r) => (r.document ? [{ id: r.document.name.split("/").pop(), ...decodeFields(r.document.fields ?? {}) }] : []));
  } catch {
    return null;
  }
}

/** When an entry was last edited in the admin, as an ISO date. Missing for content from the repo files. */
export type Dated = { updatedAt?: string };
export const dated = (v: unknown) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : undefined);

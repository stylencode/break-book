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

export async function readCollection(name: string): Promise<Record<string, unknown>[] | null> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project) return null;
  const host = process.env.NEXT_PUBLIC_USE_EMULATORS === "1" ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";
  const base = `${host}/v1/projects/${project}/databases/(default)/documents/${name}`;
  const docs: Record<string, unknown>[] = [];
  let pageToken = "";
  try {
    do {
      const res = await fetch(`${base}?pageSize=300${pageToken ? `&pageToken=${pageToken}` : ""}`);
      if (!res.ok) return null;
      const body = (await res.json()) as { documents?: { name: string; fields?: Record<string, Value> }[]; nextPageToken?: string };
      for (const d of body.documents ?? []) docs.push({ id: d.name.split("/").pop(), ...decodeFields(d.fields ?? {}) });
      pageToken = body.nextPageToken ?? "";
    } while (pageToken);
  } catch {
    return null;
  }
  return docs.length ? docs : null;
}

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Visit } from "@/lib/visitas";

type Store = { visits: Visit[] };

const REPO = "laboratorioSmartLabsas/el-pluriversal";
const BRANCH = "datos";
const REMOTE_PATH = "visitas.json";
const LOCAL = path.join(process.cwd(), "data", "visitas.json");
const MAX_VISITS = 1000;

let memory: Store | null = null;
let baseIds = new Set<string>();
let loadedAt = 0;
let dirty = false;
let flush: Promise<void> | null = null;
let lastError: string | null = null;

function githubToken() {
  const env = process.env;
  return env.VISITAS_GITHUB_TOKEN?.trim() ?? "";
}

export function historialCompartido() {
  return githubToken().length > 0;
}

export function historialError() {
  return lastError;
}

export function mergeStores(left: Store, right: Store): Store {
  const byId = new Map<string, Visit>();
  for (const visit of [...left.visits, ...right.visits]) {
    const clean = cleanVisit(visit);
    if (!clean) continue;
    const previous = byId.get(clean.id);
    if (!previous) {
      byId.set(clean.id, clean);
      continue;
    }
    const newer = clean.lastSeenAt >= previous.lastSeenAt ? clean : previous;
    byId.set(clean.id, {
      ...newer,
      visitorId: previous.visitorId || clean.visitorId,
      startedAt: Math.min(previous.startedAt, clean.startedAt),
      durationMs: Math.max(previous.durationMs, clean.durationMs),
    });
  }
  const visits = [...byId.values()].sort(
    (a, b) => b.startedAt - a.startedAt || (a.id < b.id ? -1 : 1),
  );
  if (visits.length > MAX_VISITS) visits.length = MAX_VISITS;
  return { visits };
}

export async function loadHistorial(): Promise<Store> {
  if (memory && (dirty || Date.now() - loadedAt < 15000)) {
    return clone(memory);
  }
  const local = await readLocal();
  if (!historialCompartido()) {
    memory = local;
    baseIds = idsOf(local);
    loadedAt = Date.now();
    lastError = null;
    return clone(memory);
  }
  try {
    const remote = await readRemote();
    memory = mergeStores(remote, local);
    baseIds = idsOf(memory);
    loadedAt = Date.now();
    lastError = null;
    if (canonical(memory) !== canonical(remote)) {
      dirty = true;
      await persist();
    }
  } catch (error) {
    memory = memory ? mergeStores(memory, local) : local;
    if (baseIds.size === 0) baseIds = idsOf(memory);
    lastError = error instanceof Error ? error.message : "No se pudo leer GitHub.";
  }
  return clone(memory);
}

export async function saveHistorial(store: Store) {
  if (!memory) await loadHistorial();
  memory = clone(store);
  dirty = true;
  await writeLocal(memory);
  if (!historialCompartido()) {
    baseIds = idsOf(memory);
    lastError = null;
    dirty = false;
    return;
  }
  await persist();
}

async function persist() {
  if (!flush) {
    flush = pushRemote().finally(() => {
      flush = null;
    });
  }
  await flush;
  if (dirty) await persist();
}

async function pushRemote() {
  if (!dirty || !memory) return;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const snapshot = clone(memory);
      const removed = new Set([...baseIds].filter((id) => !snapshot.visits.some((visit) => visit.id === id)));
      const current = await readRemoteFile();
      const merged = mergeStores(current.store, snapshot);
      merged.visits = merged.visits.filter((visit) => !removed.has(visit.id));
      memory = merged;
      baseIds = idsOf(merged);
      const body = canonical(memory);
      if (current.raw === body) {
        dirty = false;
        lastError = null;
        loadedAt = Date.now();
        return;
      }
      const sha = await writeRemote(body, current.sha);
      if (!sha) continue;
      dirty = canonical(memory) !== body;
      lastError = null;
      loadedAt = Date.now();
      return;
    }
    throw new Error("GitHub no aceptó el historial.");
  } catch (error) {
    dirty = true;
    lastError = error instanceof Error ? error.message : "No se pudo guardar en GitHub.";
    throw error;
  }
}

function token() {
  const value = githubToken();
  if (!value) throw new Error("Falta VISITAS_GITHUB_TOKEN.");
  return value;
}

async function github(pathname: string, init?: RequestInit) {
  const response = await fetch(`https://api.github.com${pathname}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token()}`,
      "user-agent": "el-pluriversal",
      "x-github-api-version": "2022-11-28",
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
    signal: AbortSignal.timeout(8000),
  });
  return response;
}

async function readRemote(): Promise<Store> {
  return (await readRemoteFile()).store;
}

async function readRemoteFile(): Promise<{ store: Store; sha: string | null; raw: string }> {
  const response = await github(
    `/repos/${REPO}/contents/${REMOTE_PATH}?ref=${BRANCH}`,
  );
  if (response.status === 404) return { store: { visits: [] }, sha: null, raw: "" };
  if (!response.ok) {
    throw new Error(`GitHub respondió ${response.status} al leer el historial.`);
  }
  const payload = (await response.json()) as { content?: string; sha?: string };
  const raw = Buffer.from(payload.content ?? "", "base64").toString("utf8");
  return { store: parseStore(raw), sha: payload.sha ?? null, raw: canonical(parseStore(raw)) };
}

async function writeRemote(body: string, sha: string | null) {
  const response = await github(`/repos/${REPO}/contents/${REMOTE_PATH}`, {
    method: "PUT",
    body: JSON.stringify({
      message: "Actualiza el historial de visitas.",
      content: Buffer.from(body).toString("base64"),
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (response.status === 409 || response.status === 422) return null;
  if (!response.ok) {
    throw new Error(`GitHub respondió ${response.status} al guardar el historial.`);
  }
  const payload = (await response.json()) as { content?: { sha?: string } };
  return payload.content?.sha ?? "ok";
}

async function readLocal(): Promise<Store> {
  try {
    return parseStore(await readFile(LOCAL, "utf8"));
  } catch {
    return { visits: [] };
  }
}

async function writeLocal(store: Store) {
  await mkdir(path.dirname(LOCAL), { recursive: true });
  await writeFile(LOCAL, canonical(store), { mode: 0o600 });
}

function parseStore(raw: string): Store {
  try {
    const parsed = JSON.parse(raw) as Store;
    if (!parsed || !Array.isArray(parsed.visits)) return { visits: [] };
    return mergeStores({ visits: [] }, parsed);
  } catch {
    return { visits: [] };
  }
}

function cleanVisit(visit: Visit): Visit | null {
  if (
    !visit ||
    typeof visit.id !== "string" ||
    typeof visit.visitorId !== "string" ||
    typeof visit.startedAt !== "number" ||
    typeof visit.durationMs !== "number" ||
    typeof visit.path !== "string"
  ) {
    return null;
  }
  const lastSeenAt =
    typeof visit.lastSeenAt === "number" ? visit.lastSeenAt : visit.startedAt;
  return { ...visit, lastSeenAt };
}

function idsOf(store: Store) {
  return new Set(store.visits.map((visit) => visit.id));
}

function clone(store: Store): Store {
  return { visits: store.visits.map((visit) => ({ ...visit })) };
}

function canonical(store: Store) {
  return JSON.stringify(clone(store));
}

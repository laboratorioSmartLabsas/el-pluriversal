import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { io } from "next/cache";
import type { Visit } from "@/lib/visitas";

type Store = { visits: Visit[] };

const REPO = "laboratorioSmartLabsas/el-pluriversal";
const BRANCH = "datos";
const REMOTE_PATH = "visitas.json";
const LOCAL = path.join(process.cwd(), "data", "visitas.json");
const MAX_VISITS = 1000;

type Slot = {
  memory: Store | null;
  baseIds: Set<string>;
  loadedAt: number;
  dirty: boolean;
  flush: Promise<void> | null;
  lastError: string | null;
};

function slot(): Slot {
  const holder = globalThis as typeof globalThis & { __pluriversalHistorial?: Slot };
  if (!holder.__pluriversalHistorial) {
    holder.__pluriversalHistorial = {
      memory: null,
      baseIds: new Set(),
      loadedAt: 0,
      dirty: false,
      flush: null,
      lastError: null,
    };
  }
  return holder.__pluriversalHistorial;
}

function githubToken() {
  const env = process.env;
  return env.VISITAS_GITHUB_TOKEN?.trim() ?? "";
}

export function historialCompartido() {
  return githubToken().length > 0;
}

export function historialError() {
  return slot().lastError;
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
    const earlier = previous.startedAt <= clean.startedAt ? previous : clean;
    byId.set(clean.id, {
      ...newer,
      path: earlier.path,
      seen: unionSeen(previous.seen, clean.seen),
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
  await io();
  const state = slot();
  if (state.memory && (state.dirty || Date.now() - state.loadedAt < 15000)) {
    return clone(state.memory);
  }
  const local = await readLocal();
  try {
    const remote = await readRemote();
    state.memory = mergeStores(remote, local);
    state.baseIds = idsOf(state.memory);
    state.loadedAt = Date.now();
    state.lastError = null;
    if (historialCompartido() && canonical(state.memory) !== canonical(remote)) {
      state.dirty = true;
      try {
        await persist();
      } catch (error) {
        state.lastError = error instanceof Error ? error.message : "No se pudo guardar en GitHub.";
      }
    }
  } catch (error) {
    state.memory = state.memory ? mergeStores(state.memory, local) : local;
    if (state.baseIds.size === 0) state.baseIds = idsOf(state.memory);
    state.lastError = error instanceof Error ? error.message : "No se pudo leer GitHub.";
  }
  return clone(state.memory!);
}

export async function saveHistorial(store: Store) {
  const state = slot();
  if (!state.memory) await loadHistorial();
  state.memory = clone(store);
  state.dirty = true;
  await writeLocal(state.memory);
  if (!historialCompartido()) {
    state.baseIds = idsOf(state.memory);
    state.lastError = null;
    state.dirty = false;
    return;
  }
  try {
    await persist();
  } catch (error) {
    state.lastError = error instanceof Error ? error.message : "No se pudo guardar en GitHub.";
  }
}

async function persist() {
  const state = slot();
  if (!state.flush) {
    state.flush = pushRemote().finally(() => {
      state.flush = null;
    });
  }
  await state.flush;
  if (state.dirty) await persist();
}

async function pushRemote() {
  const state = slot();
  if (!state.dirty || !state.memory) return;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const snapshot = clone(state.memory);
      const removed = new Set(
        [...state.baseIds].filter((id) => !snapshot.visits.some((visit) => visit.id === id)),
      );
      const current = await readRemoteFile();
      const merged = mergeStores(current.store, snapshot);
      merged.visits = merged.visits.filter((visit) => !removed.has(visit.id));
      state.memory = merged;
      state.baseIds = idsOf(merged);
      const body = canonical(state.memory);
      if (current.raw === body) {
        state.dirty = false;
        state.lastError = null;
        state.loadedAt = Date.now();
        return;
      }
      const sha = await writeRemote(body, current.sha);
      if (!sha) continue;
      state.dirty = canonical(state.memory) !== body;
      state.lastError = null;
      state.loadedAt = Date.now();
      return;
    }
    throw new Error("GitHub no aceptó el historial.");
  } catch (error) {
    state.dirty = true;
    state.lastError = error instanceof Error ? error.message : "No se pudo guardar en GitHub.";
    throw error;
  }
}

function token() {
  const value = githubToken();
  if (!value) throw new Error("Falta VISITAS_GITHUB_TOKEN.");
  return value;
}

async function github(pathname: string, init?: RequestInit, auth = true) {
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "el-pluriversal",
    "x-github-api-version": "2022-11-28",
  };
  if (auth) headers.authorization = `Bearer ${token()}`;
  if (init?.body) headers["content-type"] = "application/json";
  return fetch(`https://api.github.com${pathname}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
    signal: AbortSignal.timeout(8000),
  });
}

async function readRemote(): Promise<Store> {
  return (await readRemoteFile()).store;
}

async function readRemoteFile(): Promise<{ store: Store; sha: string | null; raw: string }> {
  const pathName = `/repos/${REPO}/contents/${REMOTE_PATH}?ref=${BRANCH}`;
  let response = await github(pathName, undefined, false);
  if (!response.ok && response.status !== 404 && githubToken()) {
    response = await github(pathName, undefined, true);
  }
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
  return { ...visit, lastSeenAt, seen: unionSeen(visit.seen, []) };
}

function unionSeen(left: string[] | undefined, right: string[] | undefined) {
  const seen: string[] = [];
  for (const id of [...(left ?? []), ...(right ?? [])]) {
    if (typeof id !== "string") continue;
    const clean = id.trim().slice(0, 80);
    if (!clean || seen.includes(clean)) continue;
    seen.push(clean);
    if (seen.length >= 40) break;
  }
  return seen;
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

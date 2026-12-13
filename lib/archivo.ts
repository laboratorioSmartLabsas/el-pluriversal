import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { io } from "next/cache";

const REPO = "laboratorioSmartLabsas/el-pluriversal";
const BRANCH = "datos";

type Cache<T> = {
  value: T | null;
  loadedAt: number;
  dirty: boolean;
  flush: Promise<void> | null;
};

export function githubToken() {
  const env = process.env;
  return env.VISITAS_GITHUB_TOKEN?.trim() ?? "";
}

export function createArchivo<T>(options: {
  remotePath: string;
  localName: string;
  empty: () => T;
  merge: (remote: T, local: T) => T;
  valid: (value: unknown) => value is T;
}) {
  const localPath = path.join(process.cwd(), "data", options.localName);
  const cache = sharedCache<T>(options.localName);

  async function load(): Promise<T> {
    await io();
    if (cache.value && (cache.dirty || Date.now() - cache.loadedAt < 8000)) {
      return structuredClone(cache.value);
    }
    const local = await readLocal();
    if (!githubToken()) {
      cache.value = local;
      cache.loadedAt = Date.now();
      return structuredClone(local);
    }
    try {
      const remote = await readRemote();
      const merged = options.merge(remote.value, local);
      cache.value = merged;
      cache.loadedAt = Date.now();
      if (canonical(merged) !== remote.raw) {
        cache.dirty = true;
        await persist();
      }
    } catch {
      cache.value = cache.value ? options.merge(cache.value, local) : local;
    }
    return structuredClone(cache.value);
  }

  async function save(next: T) {
    cache.value = structuredClone(next);
    cache.dirty = true;
    await writeLocal(cache.value);
    if (!githubToken()) {
      cache.dirty = false;
      return;
    }
    await persist();
  }

  async function persist() {
    if (!cache.flush) {
      cache.flush = push().finally(() => {
        cache.flush = null;
      });
    }
    await cache.flush;
    if (cache.dirty) await persist();
  }

  async function push() {
    if (!cache.dirty || !cache.value) return;
    for (let attempt = 0; attempt < 3; attempt++) {
      const snapshot = structuredClone(cache.value);
      const remote = await readRemote();
      const merged = options.merge(remote.value, snapshot);
      cache.value = merged;
      const body = canonical(merged);
      if (remote.raw === body) {
        cache.dirty = false;
        cache.loadedAt = Date.now();
        return;
      }
      const sha = await writeRemote(body, remote.sha);
      if (!sha) continue;
      cache.dirty = canonical(cache.value) !== body;
      cache.loadedAt = Date.now();
      return;
    }
    throw new Error("GitHub no aceptó el archivo.");
  }

  async function readLocal(): Promise<T> {
    try {
      const parsed = JSON.parse(await readFile(localPath, "utf8")) as unknown;
      return options.valid(parsed) ? parsed : options.empty();
    } catch {
      return options.empty();
    }
  }

  async function writeLocal(value: T) {
    await mkdir(path.dirname(localPath), { recursive: true });
    await writeFile(localPath, canonical(value), { mode: 0o600 });
  }

  async function readRemote(): Promise<{ value: T; sha: string | null; raw: string }> {
    const pathName = `/repos/${REPO}/contents/${options.remotePath}?ref=${BRANCH}`;
    let response = await github(pathName, undefined, false);
    if (!response.ok && response.status !== 404 && githubToken()) {
      response = await github(pathName, undefined, true);
    }
    if (response.status === 404) return { value: options.empty(), sha: null, raw: "" };
    if (!response.ok) throw new Error(`GitHub respondió ${response.status}.`);
    const payload = (await response.json()) as { content?: string; sha?: string };
    const text = Buffer.from(payload.content ?? "", "base64").toString("utf8");
    const parsed = JSON.parse(text) as unknown;
    const value = options.valid(parsed) ? parsed : options.empty();
    return { value, sha: payload.sha ?? null, raw: canonical(value) };
  }

  async function writeRemote(body: string, sha: string | null) {
    const response = await github(`/repos/${REPO}/contents/${options.remotePath}`, {
      method: "PUT",
      body: JSON.stringify({
        message: "Actualiza la comunidad del periódico.",
        content: Buffer.from(body).toString("base64"),
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });
    if (response.status === 409 || response.status === 422) return null;
    if (!response.ok) throw new Error(`GitHub respondió ${response.status}.`);
    return "ok";
  }

  return { load, save };
}

function sharedCache<T>(key: string): Cache<T> {
  const slot = globalThis as typeof globalThis & {
    __pluriversalArchivo?: Map<string, Cache<unknown>>;
  };
  if (!slot.__pluriversalArchivo) slot.__pluriversalArchivo = new Map();
  const existing = slot.__pluriversalArchivo.get(key);
  if (existing) return existing as Cache<T>;
  const created: Cache<T> = { value: null, loadedAt: 0, dirty: false, flush: null };
  slot.__pluriversalArchivo.set(key, created as Cache<unknown>);
  return created;
}

function canonical(value: unknown) {
  return JSON.stringify(value);
}

async function github(pathname: string, init?: RequestInit, auth = true) {
  const token = githubToken();
  if (auth && !token) throw new Error("Falta VISITAS_GITHUB_TOKEN.");
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "el-pluriversal",
    "x-github-api-version": "2022-11-28",
  };
  if (auth && token) headers.authorization = `Bearer ${token}`;
  if (init?.body) headers["content-type"] = "application/json";
  return fetch(`https://api.github.com${pathname}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
    signal: AbortSignal.timeout(8000),
  });
}

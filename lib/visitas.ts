import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type Visit = {
  id: string;
  visitorId: string;
  startedAt: number;
  lastSeenAt: number;
  durationMs: number;
  path: string;
};

type Store = { visits: Visit[] };

const FILE = path.join(process.cwd(), "data", "visitas.json");
const MAX_VISITS = 1000;
const MAX_DURATION = 4 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>) {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readStore(): Promise<Store> {
  try {
    const parsed = JSON.parse(await readFile(FILE, "utf8")) as Store;
    if (!Array.isArray(parsed.visits)) return { visits: [] };
    const seen = new Set<string>();
    return {
      visits: parsed.visits.filter((visit) => {
        if (
          !visit ||
          typeof visit.id !== "string" ||
          typeof visit.visitorId !== "string" ||
          typeof visit.startedAt !== "number" ||
          typeof visit.durationMs !== "number" ||
          typeof visit.path !== "string" ||
          seen.has(visit.id)
        ) {
          return false;
        }
        seen.add(visit.id);
        return true;
      }),
    };
  } catch {
    return { visits: [] };
  }
}

async function writeStore(store: Store) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(store), { mode: 0o600 });
}

export function forgetVisit(visitId: string) {
  return withLock(async () => {
    const store = await readStore();
    const visits = store.visits.filter((visit) => visit.id !== visitId);
    if (visits.length === store.visits.length) return;
    await writeStore({ visits });
  });
}

export function touchVisit(input: {
  visitorId: string;
  visitId: string;
  path: string;
  durationMs: number;
}) {
  return withLock(async () => {
    const store = await readStore();
    const now = Date.now();
    const claimed = Math.min(Math.max(0, input.durationMs), MAX_DURATION);
    const existing = store.visits.find((visit) => visit.id === input.visitId);

    if (existing) {
      const elapsed = now - existing.startedAt + 5000;
      existing.durationMs = Math.min(claimed, elapsed, MAX_DURATION);
      existing.lastSeenAt = now;
      existing.path = input.path;
      await writeStore(store);
      return;
    }

    const today = store.visits.filter(
      (visit) =>
        visit.visitorId === input.visitorId && now - visit.startedAt < DAY,
    );
    if (today.length >= 40) return;

    const durationMs = Math.min(claimed, 60_000);
    store.visits.unshift({
      id: input.visitId,
      visitorId: input.visitorId,
      startedAt: now - durationMs,
      lastSeenAt: now,
      durationMs,
      path: input.path,
    });
    if (store.visits.length > MAX_VISITS) store.visits.length = MAX_VISITS;
    await writeStore(store);
  });
}

export async function readStats() {
  const store = await readStore();
  const visitors = new Set(store.visits.map((visit) => visit.visitorId)).size;
  const measured = store.visits.filter((visit) => visit.durationMs > 0);
  const total = measured.reduce((sum, visit) => sum + visit.durationMs, 0);
  const average = measured.length ? total / measured.length : 0;

  return {
    visitors,
    average,
    total,
    history: store.visits.slice(0, 40),
  };
}

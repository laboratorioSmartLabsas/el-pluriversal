import { historialCompartido, historialError, loadHistorial, saveHistorial } from "@/lib/historial";

export type Visit = {
  id: string;
  visitorId: string;
  startedAt: number;
  lastSeenAt: number;
  durationMs: number;
  path: string;
};

type Store = { visits: Visit[] };

const MAX_VISITS = 1000;
const MAX_DURATION = 4 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const CONTINUITY_MS = 30 * 60 * 1000;
const BRIDGE_MS = 3 * 60 * 1000;
const SLACK_MS = 8000;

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
  return loadHistorial();
}

async function writeStore(store: Store) {
  await saveHistorial(store);
}

export function forgetVisit(visitId: string) {
  return withLock(async () => {
    const store = await readStore();
    const target = store.visits.find((visit) => visit.id === visitId);
    if (!target) return;
    const session = foldSessions(
      store.visits.filter((visit) => visit.visitorId === target.visitorId),
    ).find((item) => target.startedAt >= item.startedAt - 1000 && target.startedAt <= item.lastSeenAt + 1000);
    const from = session?.startedAt ?? target.startedAt;
    const to = session?.lastSeenAt ?? target.lastSeenAt;
    await writeStore({
      visits: store.visits.filter(
        (visit) =>
          visit.id !== visitId &&
          !(
            visit.visitorId === target.visitorId &&
            visit.startedAt >= from - 1000 &&
            visit.startedAt <= to + 1000
          ),
      ),
    });
  });
}

export function foldSessions(visits: Visit[]) {
  const groups = new Map<string, Visit[]>();
  for (const visit of visits) {
    const list = groups.get(visit.visitorId) ?? [];
    list.push(visit);
    groups.set(visit.visitorId, list);
  }
  const folded: Visit[] = [];
  for (const list of groups.values()) {
    const ordered = [...list].sort(
      (a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1),
    );
    let current = { ...ordered[0] };
    for (const next of ordered.slice(1)) {
      if (next.startedAt - current.lastSeenAt > CONTINUITY_MS) {
        folded.push(current);
        current = { ...next };
        continue;
      }
      const gap = next.startedAt - current.lastSeenAt;
      const bridge = gap > 0 && gap <= BRIDGE_MS ? gap : 0;
      const end = Math.max(current.lastSeenAt, next.lastSeenAt);
      const wall = end - current.startedAt + 5000;
      current = {
        ...current,
        lastSeenAt: end,
        durationMs: Math.min(
          MAX_DURATION,
          wall,
          Math.max(current.durationMs, next.durationMs, current.durationMs + next.durationMs + bridge),
        ),
      };
    }
    folded.push(current);
  }
  folded.sort((a, b) => b.startedAt - a.startedAt || (a.id < b.id ? -1 : 1));
  return folded;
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
    const visits = foldSessions(store.visits);
    const existing =
      visits.find((visit) => visit.id === input.visitId) ??
      visits.find(
        (visit) =>
          visit.visitorId === input.visitorId && now - visit.lastSeenAt <= CONTINUITY_MS,
      );

    if (existing) {
      const gap = Math.max(0, now - existing.lastSeenAt);
      const bridge = gap > 0 && gap <= BRIDGE_MS ? gap : 0;
      const next =
        existing.id === input.visitId
          ? Math.max(existing.durationMs, claimed)
          : existing.durationMs + claimed + bridge;
      const wall = now - existing.startedAt + SLACK_MS;
      existing.durationMs = Math.min(MAX_DURATION, wall, next);
      existing.lastSeenAt = now;
      if (visits.length > MAX_VISITS) visits.length = MAX_VISITS;
      await writeStore({ visits });
      return;
    }

    const today = visits.filter(
      (visit) => visit.visitorId === input.visitorId && now - visit.startedAt < DAY,
    );
    if (today.length >= 40) return;

    const durationMs = Math.min(claimed, 60_000);
    visits.unshift({
      id: input.visitId,
      visitorId: input.visitorId,
      startedAt: now - durationMs,
      lastSeenAt: now,
      durationMs,
      path: input.path,
    });
    if (visits.length > MAX_VISITS) visits.length = MAX_VISITS;
    await writeStore({ visits });
  });
}

export async function readStats() {
  const store = await readStore();
  const visits = foldSessions(store.visits);
  const visitors = new Set(visits.map((visit) => visit.visitorId)).size;
  const measured = visits.filter((visit) => visit.durationMs > 0);
  const total = measured.reduce((sum, visit) => sum + visit.durationMs, 0);
  const average = measured.length ? total / measured.length : 0;

  return {
    visitors,
    average,
    total,
    shared: historialCompartido(),
    error: historialError(),
    history: visits.slice(0, 40),
  };
}

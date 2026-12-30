import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { readToken, signToken } from "@/lib/maestro";
import { createArchivo } from "@/lib/archivo";
import { authorByName, authorBySlug } from "@/lib/autores";
import { SECTIONS, libraryBySlug, subsectionBySlug, type SectionKey } from "@/lib/paper";
import { SEED_PIECES } from "@/lib/semilla";

const WEEK = 60 * 60 * 24 * 14;

export type Reader = {
  id: string;
  username: string;
  name: string;
  photo: string;
  bio: string;
  privateNote: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: number;
  updatedAt: number;
};

export type Publication = {
  id: string;
  section: SectionKey;
  title: string;
  body: string;
  authorName: string;
  authorSlug?: string;
  when: string;
  place: string;
  startsAt?: number;
  image?: string;
  subsection: string;
  source?: string;
  sourceYear?: string;
  credit?: string;
  createdAt: number;
  updatedAt: number;
};

export type Comment = {
  id: string;
  publicationId: string;
  parentId: string;
  userId: string;
  body: string;
  votes: Record<string, 1 | -1>;
  createdAt: number;
  updatedAt: number;
};

export type PaperMessage = {
  id: string;
  fromUserId: string;
  to: string;
  publicationId: string;
  body: string;
  createdAt: number;
  readAt: number;
  updatedAt: number;
};

export type Notice = {
  id: string;
  userId: string;
  publicationId: string;
  title: string;
  createdAt: number;
  seenAt: number;
  updatedAt: number;
};

export type Favorite = {
  id: string;
  userId: string;
  publicationId: string;
  active: boolean;
  createdAt: number;
  updatedAt: number;
};

export type PasswordReset = {
  id: string;
  username: string;
  status: "espera" | "lista" | "hecha";
  createdAt: number;
  updatedAt: number;
};

export type ShareTally = {
  id: string;
  count: number;
  updatedAt: number;
};

export type ShareMark = {
  id: string;
  publicationId: string;
  actorId: string;
  createdAt: number;
};

type Doc = {
  users: Reader[];
  publications: Publication[];
  comments: Comment[];
  messages: PaperMessage[];
  notices: Notice[];
  favorites: Favorite[];
  resets?: PasswordReset[];
  shares?: ShareTally[];
  shareMarks?: ShareMark[];
};

const empty = (): Doc => ({
  users: [],
  publications: [],
  comments: [],
  messages: [],
  notices: [],
  favorites: [],
  resets: [],
  shares: [],
  shareMarks: [],
});

function isDoc(value: unknown): value is Doc {
  if (!value || typeof value !== "object") return false;
  const doc = value as Doc;
  return (
    Array.isArray(doc.users) &&
    Array.isArray(doc.publications) &&
    Array.isArray(doc.comments) &&
    Array.isArray(doc.messages) &&
    Array.isArray(doc.notices) &&
    Array.isArray(doc.favorites)
  );
}

function mergeShares(left: ShareTally[] = [], right: ShareTally[] = []) {
  const map = new Map<string, ShareTally>();
  for (const item of [...left, ...right]) {
    if (!item || typeof item.id !== "string" || typeof item.count !== "number") continue;
    const count = Math.max(0, Math.floor(item.count));
    const updatedAt = typeof item.updatedAt === "number" ? item.updatedAt : 0;
    const previous = map.get(item.id);
    if (
      !previous ||
      count > previous.count ||
      (count === previous.count && updatedAt >= previous.updatedAt)
    ) {
      map.set(item.id, { id: item.id.slice(0, 80), count, updatedAt });
    }
  }
  return [...map.values()];
}

function mergeShareMarks(left: ShareMark[] = [], right: ShareMark[] = []) {
  const map = new Map<string, ShareMark>();
  for (const item of [...left, ...right]) {
    if (!item || typeof item.publicationId !== "string" || typeof item.actorId !== "string") continue;
    const publicationId = item.publicationId.slice(0, 80);
    const actorId = item.actorId.slice(0, 80);
    if (!publicationId || !actorId) continue;
    const id = `${publicationId}:${actorId}`;
    const createdAt = typeof item.createdAt === "number" ? item.createdAt : 0;
    const previous = map.get(id);
    if (!previous || createdAt < previous.createdAt) {
      map.set(id, { id, publicationId, actorId, createdAt });
    }
  }
  return [...map.values()];
}

function newer<T extends { id: string; updatedAt: number }>(items: T[]) {
  const map = new Map<string, T>();
  for (const item of items) {
    if (!item || typeof item.id !== "string") continue;
    const previous = map.get(item.id);
    if (!previous || (item.updatedAt ?? 0) >= (previous.updatedAt ?? 0)) map.set(item.id, item);
  }
  return [...map.values()];
}

const archivo = createArchivo<Doc>({
  remotePath: "comunidad.json",
  localName: "comunidad.json",
  empty,
  valid: isDoc,
  merge: (remote, local) => ({
    users: newer([...remote.users, ...local.users]),
    publications: newer([...remote.publications, ...local.publications]),
    comments: newer([...remote.comments, ...local.comments]),
    messages: newer([...remote.messages, ...local.messages]),
    notices: newer([...remote.notices, ...local.notices]),
    favorites: newer([...remote.favorites, ...local.favorites]),
    resets: newer([...(remote.resets ?? []), ...(local.resets ?? [])]),
    shares: mergeShares(remote.shares, local.shares),
    shareMarks: mergeShareMarks(remote.shareMarks, local.shareMarks),
  }),
});

let chain: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>) {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
}

function passwordOk(password: string, salt: string, hash: string) {
  const digest = hashPassword(password, salt);
  const left = Buffer.from(digest);
  const right = Buffer.from(hash);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function cleanNoticeImage(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") return "";
  const image = value.replace(/\s/g, "");
  if (image.length > 1_400_000) return null;
  if (!/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(image)) return null;
  return image;
}

function cleanPhoto(value: unknown) {
  if (typeof value !== "string" || value === "") return "";
  if (value.length > 60000) return null;
  if (!/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(value)) return null;
  return value.replace(/\s/g, "");
}

export function publicName(user: Pick<Reader, "name" | "username">) {
  return user.name.trim() || user.username;
}

export function scoreOf(votes: Record<string, 1 | -1>) {
  return Object.values(votes).reduce((sum, vote) => sum + vote, 0);
}

export const readerCookie = {
  name: "lector_sesion",
  maxAge: WEEK,
};

export async function sealReader(userId: string) {
  return signToken({ k: "lector", id: userId, exp: Date.now() + WEEK * 1000 });
}

export async function openReader(token: string | undefined) {
  await io();
  const payload = await readToken<{ k?: string; id?: string; exp?: number }>(token);
  if (!payload || payload.k !== "lector" || typeof payload.id !== "string") return null;
  if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
  return payload.id;
}

export async function findReader(userId: string) {
  const doc = await archivo.load();
  return doc.users.find((user) => user.id === userId) ?? null;
}

export function createAccount(username: string, password: string) {
  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(name)) {
    return Promise.reject(new Error("usuario"));
  }
  if (password.length < 8 || password.length > 80) {
    return Promise.reject(new Error("clave"));
  }
  return withLock(async () => {
    const doc = await archivo.load();
    if (doc.users.some((user) => user.username === name)) {
      throw new Error("existe");
    }
    const now = Date.now();
    const salt = randomBytes(16).toString("hex");
    const user: Reader = {
      id: randomUUID(),
      username: name,
      name: "",
      photo: "",
      bio: "",
      privateNote: "",
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      createdAt: now,
      updatedAt: now,
    };
    doc.users.push(user);
    await archivo.save(doc);
    return user;
  });
}

function resetsOf(doc: Doc) {
  if (!Array.isArray(doc.resets)) doc.resets = [];
  return doc.resets;
}

export function askPasswordReset(username: string) {
  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(name)) return Promise.reject(new Error("usuario"));
  return withLock(async () => {
    const doc = await archivo.load();
    const resets = resetsOf(doc);
    if (!doc.users.some((user) => user.username === name)) return "ausente" as const;
    const open = resets.filter((item) => item.username === name && item.status !== "hecha");
    if (open.some((item) => item.status === "lista")) return "lista";
    if (open.some((item) => item.status === "espera")) return "espera";
    const now = Date.now();
    resets.push({
      id: randomUUID(),
      username: name,
      status: "espera",
      createdAt: now,
      updatedAt: now,
    });
    await archivo.save(doc);
    return "espera" as const;
  });
}

export function allowPasswordReset(username: string) {
  const name = username.trim().toLowerCase();
  return withLock(async () => {
    const doc = await archivo.load();
    const pending = resetsOf(doc).filter((reset) => reset.username === name && reset.status === "espera");
    if (pending.length === 0) return false;
    const now = Date.now();
    for (const item of pending) {
      item.status = "lista";
      item.updatedAt = now;
    }
    await archivo.save(doc);
    return true;
  });
}

export function replacePassword(username: string, password: string) {
  const name = username.trim().toLowerCase();
  if (password.length < 8 || password.length > 80) return Promise.reject(new Error("clave"));
  return withLock(async () => {
    const doc = await archivo.load();
    const ready = resetsOf(doc).filter((reset) => reset.username === name && reset.status === "lista");
    const user = doc.users.find((reader) => reader.username === name);
    if (ready.length === 0 || !user) throw new Error("espera");
    user.passwordSalt = randomBytes(16).toString("hex");
    user.passwordHash = hashPassword(password, user.passwordSalt);
    user.updatedAt = Date.now();
    for (const item of ready) {
      item.status = "hecha";
      item.updatedAt = user.updatedAt;
    }
    await archivo.save(doc);
    return user;
  });
}

export async function passwordResets() {
  const doc = await archivo.load();
  return resetsOf(doc)
    .filter((item) => item.status === "espera" || item.status === "lista")
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function enterAccount(username: string, password: string) {
  const name = username.trim().toLowerCase();
  return withLock(async () => {
    const doc = await archivo.load();
    const user = doc.users.find((item) => item.username === name);
    if (!user || !passwordOk(password, user.passwordSalt, user.passwordHash)) return null;
    return user;
  });
}

export function saveProfile(
  userId: string,
  input: { name: string; bio: string; photo: string; privateNote: string },
) {
  const photo = cleanPhoto(input.photo);
  if (photo === null) return Promise.reject(new Error("foto"));
  return withLock(async () => {
    const doc = await archivo.load();
    const user = doc.users.find((item) => item.id === userId);
    if (!user) throw new Error("ausente");
    user.name = cleanText(input.name, 80);
    user.bio = cleanText(input.bio, 500);
    user.photo = photo;
    user.privateNote = cleanText(input.privateNote, 2000);
    user.updatedAt = Date.now();
    await archivo.save(doc);
    return user;
  });
}

export function savePassword(userId: string, current: string, next: string) {
  if (next.length < 8 || next.length > 80) return Promise.reject(new Error("clave"));
  return withLock(async () => {
    const doc = await archivo.load();
    const user = doc.users.find((item) => item.id === userId);
    if (!user || !passwordOk(current, user.passwordSalt, user.passwordHash)) return false;
    user.passwordSalt = randomBytes(16).toString("hex");
    user.passwordHash = hashPassword(next, user.passwordSalt);
    user.updatedAt = Date.now();
    await archivo.save(doc);
    return true;
  });
}

function sectionKey(value: string): SectionKey | null {
  return SECTIONS.find((section) => section.key === value)?.key ?? null;
}

function seedPieces(): Publication[] {
  return SEED_PIECES.map((piece) => ({ ...piece }));
}

export function withSeeds(pieces: Publication[]) {
  const byId = new Map(pieces.map((piece) => [piece.id, piece]));
  for (const piece of seedPieces()) {
    if (!byId.has(piece.id)) byId.set(piece.id, piece);
  }
  return [...byId.values()];
}

export function publishPiece(input: {
  section: string;
  title: string;
  body: string;
  authorName: string;
  authorSlug: string;
  when: string;
  place: string;
  subsection: string;
  image?: string;
}) {
  const section = sectionKey(input.section);
  const title = cleanText(input.title, 140);
  const body = cleanText(input.body, 8000);
  const image = cleanNoticeImage(input.image);
  const subsection =
    section === "el-pluriversal"
      ? (subsectionBySlug(input.subsection)?.slug ?? "")
      : section === "biblioteca"
        ? (libraryBySlug(input.subsection)?.slug ?? "")
        : "";
  if (image === null || !section || !title) return Promise.reject(new Error("pieza"));
  if (!body && !(section === "el-pluriversal" && subsection === "clasificados" && image)) {
    return Promise.reject(new Error("pieza"));
  }
  const classified = section === "el-pluriversal" && subsection === "clasificados";
  const author =
    authorBySlug(input.authorSlug) ??
    authorByName(input.authorName) ??
    (classified ? authorBySlug("pluriversal") : null);
  if ((section === "el-pluriversal" || section === "biblioteca") && !subsection) {
    return Promise.reject(new Error("pieza"));
  }
  if (!author) return Promise.reject(new Error("autor"));
  return withLock(async () => {
    const doc = await archivo.load();
    const now = Date.now();
    const piece: Publication = {
      id: randomUUID(),
      section,
      title,
      body,
      authorName: author.name,
      authorSlug: author.slug,
      when: section === "agenda" ? cleanText(input.when, 80) : "",
      place: section === "agenda" ? cleanText(input.place, 120) : "",
      ...(subsection === "clasificados" && image ? { image } : {}),
      subsection,
      createdAt: now,
      updatedAt: now,
    };
    doc.publications.unshift(piece);
    for (const user of doc.users) {
      doc.notices.push({
        id: `${user.id}:${piece.id}`,
        userId: user.id,
        publicationId: piece.id,
        title: piece.title,
        createdAt: now,
        seenAt: 0,
        updatedAt: now,
      });
    }
    await archivo.save(doc);
    return piece;
  });
}

const bogotaDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function eventDateHasPassed(piece: Publication, now: number) {
  if (piece.section !== "agenda" || !piece.startsAt) return false;
  return bogotaDay.format(new Date(piece.startsAt)) < bogotaDay.format(new Date(now));
}

export async function everyPiece() {
  const doc = await archivo.load();
  const now = Date.now();
  return withSeeds(doc.publications).filter((piece) => !eventDateHasPassed(piece, now));
}

export async function piecesIn(section: SectionKey, subsection?: string) {
  const pieces = await everyPiece();
  const list = pieces.filter((piece) => piece.section === section && (!subsection || piece.subsection === subsection));
  if (section !== "agenda") return list.sort((a, b) => b.createdAt - a.createdAt);
  return list.sort((a, b) => (a.startsAt ?? a.createdAt) - (b.startsAt ?? b.createdAt));
}

export async function piecesByAuthor(slug: string) {
  const author = authorBySlug(slug);
  if (!author) return [];
  const pieces = await everyPiece();
  return pieces
    .filter(
      (piece) =>
        piece.subsection !== "clasificados" &&
        (piece.authorSlug === slug || (!piece.authorSlug && piece.authorName === author.name)),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function loosePieces(section: SectionKey = "el-pluriversal") {
  const doc = await archivo.load();
  return doc.publications
    .filter((piece) => piece.section === section && !piece.subsection)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function pieceById(id: string) {
  const pieces = await everyPiece();
  return pieces.find((piece) => piece.id === id) ?? null;
}

export function addComment(userId: string, publicationId: string, parentId: string, body: string) {
  const text = cleanText(body, 2000);
  if (!text) return Promise.reject(new Error("vacio"));
  return withLock(async () => {
    const doc = await archivo.load();
    if (!doc.publications.some((piece) => piece.id === publicationId)) throw new Error("ausente");
    if (parentId && !doc.comments.some((comment) => comment.id === parentId)) throw new Error("ausente");
    const now = Date.now();
    const comment: Comment = {
      id: randomUUID(),
      publicationId,
      parentId,
      userId,
      body: text,
      votes: {},
      createdAt: now,
      updatedAt: now,
    };
    doc.comments.push(comment);
    await archivo.save(doc);
    return comment;
  });
}

export function castVote(userId: string, commentId: string, value: 1 | -1 | 0) {
  return withLock(async () => {
    const doc = await archivo.load();
    const comment = doc.comments.find((item) => item.id === commentId);
    if (!comment) throw new Error("ausente");
    if (value === 0) delete comment.votes[userId];
    else comment.votes[userId] = value;
    comment.updatedAt = Date.now();
    await archivo.save(doc);
    return scoreOf(comment.votes);
  });
}

export function toggleFavorite(userId: string, publicationId: string) {
  return withLock(async () => {
    const doc = await archivo.load();
    if (!withSeeds(doc.publications).some((piece) => piece.id === publicationId)) throw new Error("ausente");
    const id = `${userId}:${publicationId}`;
    const now = Date.now();
    const current = doc.favorites.find((item) => item.id === id);
    if (current) {
      current.active = !current.active;
      current.updatedAt = now;
      await archivo.save(doc);
      return current.active;
    }
    doc.favorites.push({
      id,
      userId,
      publicationId,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
    await archivo.save(doc);
    return true;
  });
}

export function sendPaperMessage(input: {
  fromUserId: string;
  to: string;
  publicationId: string;
  body: string;
}) {
  const text = cleanText(input.body, 2000);
  const to = cleanText(input.to, 80);
  if (!text || !to) return Promise.reject(new Error("vacio"));
  return withLock(async () => {
    const doc = await archivo.load();
    if (to !== "periodico" && to !== "autor" && !doc.users.some((user) => user.id === to)) {
      throw new Error("ausente");
    }
    const now = Date.now();
    const message: PaperMessage = {
      id: randomUUID(),
      fromUserId: input.fromUserId,
      to,
      publicationId: cleanText(input.publicationId, 80),
      body: text,
      createdAt: now,
      readAt: 0,
      updatedAt: now,
    };
    doc.messages.push(message);
    await archivo.save(doc);
    return message;
  });
}

export async function debateOf(publicationId: string, userId: string | null) {
  const doc = await archivo.load();
  return doc.comments
    .filter((comment) => comment.publicationId === publicationId)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((comment) => {
      const author = doc.users.find((user) => user.id === comment.userId);
      return {
        id: comment.id,
        parentId: comment.parentId,
        body: comment.body,
        createdAt: comment.createdAt,
        userId: comment.userId,
        authorName: author ? publicName(author) : "Lector",
        authorUsername: author?.username ?? "",
        authorPhoto: author?.photo ?? "",
        score: scoreOf(comment.votes),
        mine: userId ? (comment.votes[userId] ?? 0) : 0,
      };
    });
}

export async function noticesFor(userId: string) {
  const doc = await archivo.load();
  const user = doc.users.find((item) => item.id === userId);
  const stored = doc.notices.filter((notice) => notice.userId === userId);
  const known = new Set(stored.map((notice) => notice.publicationId));
  const pending = user
    ? seedPieces()
        .filter((piece) => user.createdAt <= piece.createdAt && !known.has(piece.id))
        .map((piece) => ({
          id: `${user.id}:${piece.id}`,
          userId: user.id,
          publicationId: piece.id,
          title: piece.title,
          createdAt: piece.createdAt,
          seenAt: 0,
          updatedAt: piece.createdAt,
        }))
    : [];
  return [...stored, ...pending]
    .filter((notice) => !notice.seenAt)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function seeNotice(userId: string, publicationId: string) {
  return withLock(async () => {
    const doc = await archivo.load();
    const now = Date.now();
    let changed = false;
    let found = false;
    for (const notice of doc.notices) {
      if (notice.userId === userId && notice.publicationId === publicationId) {
        found = true;
        if (!notice.seenAt) {
          notice.seenAt = now;
          notice.updatedAt = now;
          changed = true;
        }
      }
    }
    const seed = seedPieces().find((piece) => piece.id === publicationId);
    if (seed && !found) {
      doc.notices.push({
        id: `${userId}:${publicationId}`,
        userId,
        publicationId,
        title: seed.title,
        createdAt: seed.createdAt,
        seenAt: now,
        updatedAt: now,
      });
      changed = true;
    }
    if (changed) await archivo.save(doc);
  });
}

export async function mailbox(userId: string) {
  const doc = await archivo.load();
  const mine = doc.messages.filter(
    (message) => message.to === userId || message.fromUserId === userId,
  );
  return mine
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((message) => ({
      ...message,
      fromName: nameOf(doc, message.fromUserId),
      toName:
        message.to === "periodico"
          ? "El periódico"
          : message.to === "autor"
            ? "El autor"
            : nameOf(doc, message.to),
    }));
}

export function markMailbox(userId: string) {
  return withLock(async () => {
    const doc = await archivo.load();
    const now = Date.now();
    let changed = false;
    for (const message of doc.messages) {
      if (message.to === userId && !message.readAt) {
        message.readAt = now;
        message.updatedAt = now;
        changed = true;
      }
    }
    if (changed) await archivo.save(doc);
  });
}

export async function unreadMessages(userId: string) {
  const doc = await archivo.load();
  return doc.messages.filter((message) => message.to === userId && !message.readAt).length;
}

export function recordShare(publicationId: string, actorId: string) {
  const id = cleanText(publicationId, 80);
  const actor = cleanText(actorId, 80);
  if (!id || !actor) return Promise.reject(new Error("ausente"));
  return withLock(async () => {
    const doc = await archivo.load();
    if (!withSeeds(doc.publications).some((piece) => piece.id === id)) throw new Error("ausente");
    const shares = doc.shares ?? [];
    const marks = doc.shareMarks ?? [];
    const markId = `${id}:${actor}`;
    const already = marks.some((item) => item.id === markId);
    const current = shares.find((item) => item.id === id);
    if (already) return current?.count ?? 0;
    const now = Date.now();
    if (current) {
      current.count += 1;
      current.updatedAt = now;
    } else {
      shares.push({ id, count: 1, updatedAt: now });
    }
    marks.push({ id: markId, publicationId: id, actorId: actor, createdAt: now });
    doc.shares = shares;
    doc.shareMarks = marks;
    await archivo.save(doc);
    return shares.find((item) => item.id === id)?.count ?? 1;
  });
}

export async function shareCounts() {
  const doc = await archivo.load();
  return new Map((doc.shares ?? []).map((item) => [item.id, item.count]));
}

export async function favoriteCounts() {
  const doc = await archivo.load();
  const people = new Map<string, Set<string>>();
  for (const item of doc.favorites) {
    if (!item.active) continue;
    const set = people.get(item.publicationId) ?? new Set<string>();
    set.add(item.userId);
    people.set(item.publicationId, set);
  }
  return new Map([...people].map(([id, set]) => [id, set.size]));
}

export async function favored(userId: string, publicationId: string) {
  const doc = await archivo.load();
  return doc.favorites.some(
    (item) => item.userId === userId && item.publicationId === publicationId && item.active,
  );
}

export async function favoritesOf(userId: string) {
  const doc = await archivo.load();
  const ids = new Set(
    doc.favorites.filter((item) => item.userId === userId && item.active).map((item) => item.publicationId),
  );
  return withSeeds(doc.publications).filter((piece) => ids.has(piece.id));
}

export async function enrolledReaders() {
  const doc = await archivo.load();
  return [...doc.users]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((user) => ({
      username: user.username,
      name: user.name.trim(),
      bio: user.bio.trim(),
      createdAt: user.createdAt,
    }));
}

export async function privateNotes() {
  const doc = await archivo.load();
  return doc.users
    .filter((user) => user.privateNote.trim())
    .map((user) => ({
      username: user.username,
      name: publicName(user),
      privateNote: user.privateNote,
    }));
}

export async function paperInbox() {
  const doc = await archivo.load();
  return doc.messages
    .filter((message) => message.to === "periodico" || message.to === "autor")
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((message) => ({
      ...message,
      fromName: nameOf(doc, message.fromUserId),
    }));
}

function nameOf(doc: Doc, userId: string) {
  const user = doc.users.find((item) => item.id === userId);
  return user ? publicName(user) : "Lector";
}

export function readerView(user: Reader) {
  return {
    id: user.id,
    username: user.username,
    name: publicName(user),
    photo: user.photo,
    bio: user.bio,
    privateNote: user.privateNote,
  };
}

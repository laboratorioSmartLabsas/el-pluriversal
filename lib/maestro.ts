import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SALT = Buffer.from("9058fccb58bd3d43d3279ddcff6bc730", "hex");
const HASH = Buffer.from(
  "b955a6365cdb81876a51c6b0767c1ac8c4efdb44f36ad3004f5ce0673b6dbc83440e6697d11df06177fcdcf0456a98df50b207f31b8e1f7ed2f9f777d6b55d6b",
  "hex",
);

const SECRET_FILE = path.join(process.cwd(), "data", "session-secret");
const WEEK = 60 * 60 * 24 * 14;

function sameLengthEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function passwordMatches(user: string, password: string) {
  const expectedUser = process.env.MAESTRO_USER?.trim() || "maestro";
  const userOk = sameLengthEqual(user, expectedUser);
  const override = process.env.MAESTRO_PASSWORD;
  if (override) return userOk && sameLengthEqual(password, override);

  const digest = scryptSync(password, SALT, HASH.length, {
    N: 16384,
    r: 8,
    p: 1,
  });
  const passOk = digest.length === HASH.length && timingSafeEqual(digest, HASH);
  return userOk && passOk;
}

async function secret() {
  const fromEnv = process.env.MAESTRO_SECRET?.trim();
  if (fromEnv) return fromEnv;
  await mkdir(path.dirname(SECRET_FILE), { recursive: true });
  try {
    const existing = (await readFile(SECRET_FILE, "utf8")).trim();
    if (existing) return existing;
  } catch {
    // The first login creates the signing secret on this machine.
  }
  const created = randomBytes(32).toString("hex");
  await writeFile(SECRET_FILE, created, { mode: 0o600 });
  return created;
}

export async function signToken(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", await secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export async function readToken<T>(token: string | undefined) {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", await secret()).update(body).digest("base64url");
  if (!sameLengthEqual(sig, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function sealSession() {
  return signToken({ u: "maestro", exp: Date.now() + WEEK * 1000 });
}

export async function openSession(token: string | undefined) {
  const payload = await readToken<{ u?: string; exp?: number }>(token);
  return Boolean(payload && payload.u === "maestro" && typeof payload.exp === "number" && payload.exp > Date.now());
}

export const sessionCookie = {
  name: "maestro_sesion",
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK,
  },
};

import JSZip from "jszip";

export type IgUser = {
  username: string;
  href: string;
  timestamp: number | null;
};

export type ParseResult = {
  followers: IgUser[];
  following: IgUser[];
  mutual: IgUser[];
  notFollowingBack: IgUser[];
  fans: IgUser[];
};

export type ProgressStep =
  | "opening"
  | "locating"
  | "reading-followers"
  | "reading-following"
  | "comparing"
  | "done";

export type ParseErrorCode =
  | "zip-invalid"
  | "no-followers-data"
  | "missing-followers"
  | "missing-following"
  | "empty-data";

export class InstagramParseError extends Error {
  constructor(code: ParseErrorCode) {
    super(code);
    this.name = "InstagramParseError";
  }
}

type ListKind = "followers" | "following";

type RelationshipEntry = {
  title?: string;
  string_list_data?: { href?: string; value?: string; timestamp?: number }[];
};

const USERNAME_PATTERN = /^[a-z0-9._]{1,30}$/i;

// Instagram URL paths that are not profiles.
const RESERVED_PATHS = new Set([
  "_u", "p", "reel", "reels", "stories", "explore", "accounts", "direct", "about",
]);

/* --------------------------------- Helpers -------------------------------- */

function createUser(username: string, timestamp: number | null): IgUser {
  return {
    username,
    // Built from the validated username, never copied from the file.
    href: `https://www.instagram.com/${username}/`,
    timestamp,
  };
}

function cleanUsername(value: string | undefined): string | null {
  const username = value?.trim().replace(/^@/, "");
  return username && USERNAME_PATTERN.test(username) ? username : null;
}

/** Supports instagram.com/name and instagram.com/_u/name. */
function usernameFromUrl(href: string | undefined): string | null {
  if (!href) return null;

  try {
    const url = new URL(href);
    if (!/^(www\.)?instagram\.com$/i.test(url.hostname)) return null;

    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "_u") parts.shift();

    if (parts.length !== 1 || RESERVED_PATHS.has(parts[0].toLowerCase())) {
      return null;
    }
    return cleanUsername(parts[0]);
  } catch {
    return null;
  }
}

function uniqueUsers(users: IgUser[]): IgUser[] {
  const map = new Map<string, IgUser>();

  for (const user of users) {
    const key = user.username.toLowerCase();
    if (!map.has(key)) map.set(key, user);
  }
  return Array.from(map.values());
}

/* ------------------------------ HTML and JSON ----------------------------- */

function parseHtml(html: string): IgUser[] {
  const document = new DOMParser().parseFromString(html, "text/html");
  const users: IgUser[] = [];

  for (const anchor of document.querySelectorAll("a[href]")) {
    const username = usernameFromUrl(anchor.getAttribute("href") ?? undefined);
    // Dates in HTML exports depend on the account language, so they are skipped.
    if (username) users.push(createUser(username, null));
  }
  return users;
}

function parseJson(text: string, kind: ListKind): IgUser[] {
  const raw: unknown = JSON.parse(text);

  const list = Array.isArray(raw)
    ? raw
    : (raw as Record<string, unknown> | null)?.[`relationships_${kind}`];

  if (!Array.isArray(list)) return [];

  const users: IgUser[] = [];

  for (const entry of list as RelationshipEntry[]) {
    const item = entry?.string_list_data?.[0];

    // Followers keep the name in "value"; following often only in "title".
    const username =
      cleanUsername(item?.value) ??
      cleanUsername(entry?.title) ??
      usernameFromUrl(item?.href);

    if (username) users.push(createUser(username, item?.timestamp ?? null));
  }
  return users;
}

/* -------------------------------- ZIP reading ------------------------------ */

/** Matches followers_1.html or following.json, but not removed_followers.json. */
function findFiles(zip: JSZip, kind: ListKind, extension: "html" | "json") {
  const pattern = new RegExp(
    `followers_and_following/${kind}(_\\d+)?\\.${extension}$`,
    "i"
  );
  return Object.values(zip.files).filter(
    (file) => !file.dir && pattern.test(file.name)
  );
}

/** Tries HTML first and falls back to JSON. */
async function readList(zip: JSZip, kind: ListKind): Promise<IgUser[]> {
  for (const extension of ["html", "json"] as const) {
    const users: IgUser[] = [];

    for (const file of findFiles(zip, kind, extension)) {
      try {
        const text = await file.async("text");
        const parsed =
          extension === "html" ? parseHtml(text) : parseJson(text, kind);

        for (const user of parsed) users.push(user);
      } catch (error) {
        // A partly read list would give wrong results, so stop here.
        console.warn(`[Instagram Parser] Failed to read ${file.name}`, error);
        throw new InstagramParseError("empty-data");
      }
    }

    if (users.length > 0) return uniqueUsers(users);
  }
  return [];
}

/* ------------------------------- Entry point ------------------------------ */

export async function parseInstagramExport(
  file: File,
  onProgress?: (step: ProgressStep) => void
): Promise<ParseResult> {
  onProgress?.("opening");

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(file);
  } catch {
    throw new InstagramParseError("zip-invalid");
  }

  onProgress?.("locating");

  const hasData = Object.keys(zip.files).some((path) =>
    path.toLowerCase().includes("followers_and_following/")
  );
  if (!hasData) throw new InstagramParseError("no-followers-data");

  onProgress?.("reading-followers");
  const followers = await readList(zip, "followers");

  onProgress?.("reading-following");
  const following = await readList(zip, "following");

  if (followers.length === 0 && following.length === 0) {
    throw new InstagramParseError("empty-data");
  }
  // With only one list the comparison would be wrong.
  if (followers.length === 0) throw new InstagramParseError("missing-followers");
  if (following.length === 0) throw new InstagramParseError("missing-following");

  onProgress?.("comparing");

  const key = (user: IgUser) => user.username.toLowerCase();
  const followerSet = new Set(followers.map(key));
  const followingSet = new Set(following.map(key));

  const result: ParseResult = {
    followers,
    following,
    mutual: following.filter((user) => followerSet.has(key(user))),
    notFollowingBack: following.filter((user) => !followerSet.has(key(user))),
    fans: followers.filter((user) => !followingSet.has(key(user))),
  };

  onProgress?.("done");
  return result;
}
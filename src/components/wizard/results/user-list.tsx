"use client";

import { useMemo, useState } from "react";
import {
  Search, ExternalLink, ArrowUpDown, Check, Heart, UserX, Undo2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/i18n-context";
import type { IgUser } from "@/lib/instagram-parser";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/avatar";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { isFlagged, toggleFlagged } from "@/lib/flagged-profiles";

type Status = "done" | "keep" | "gone";
type Filter = "todo" | Status;
type Statuses = Record<string, Status>;

const STORAGE_KEY = "followcheck:statuses";
const PAGE_SIZE = 50;

// Oznake se čuvaju samo u browseru korisnika.
function loadStatuses(): Statuses {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function saveStatuses(statuses: Statuses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
  } catch {
    // Privatni režim ili pun storage: oznake važe samo do osvežavanja.
  }
}

export function UserList({
  users,
  emptyListMessage,
  accent = "ink",
}: {
  users: IgUser[];
  emptyListMessage: string;
  accent?: "ink" | "warn" | "fan" | "signal";
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [sortAlpha, setSortAlpha] = useState(false);
  const [filter, setFilter] = useState<Filter>("todo");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [statuses, setStatuses] = useState<Statuses>(loadStatuses);
  const [lastOpened, setLastOpened] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Uključuje i profile označene starom opcijom "Deaktiviran?".
  const statusByUser = useMemo(() => {
    const map = new Map<string, Status>();
    for (const { username } of users) {
      const status =
        statuses[username.toLowerCase()] ??
        (isFlagged(username) ? "gone" : undefined);
      if (status) map.set(username, status);
    }
    return map;
  }, [users, statuses]);

  function setStatus(username: string, status: Status | null) {
    if (isFlagged(username)) toggleFlagged(username);

    const next = { ...statuses };
    if (status) next[username.toLowerCase()] = status;
    else delete next[username.toLowerCase()];

    setStatuses(next);
    saveStatuses(next);
  }

  function resetStatuses() {
    for (const { username } of users) {
      if (isFlagged(username)) toggleFlagged(username);
    }
    const next = { ...statuses };
    for (const { username } of users) delete next[username.toLowerCase()];
    setStatuses(next);
    saveStatuses(next);
    setConfirmReset(false);
  }

  const counts: Record<Filter, number> = { todo: 0, done: 0, keep: 0, gone: 0 };
  for (const { username } of users) {
    counts[statusByUser.get(username) ?? "todo"]++;
  }
  const reviewed = users.length - counts.todo;
  const hasDates = users.some((user) => user.timestamp !== null);
  const q = query.trim().replace(/^@/, "").toLowerCase();

  // Pretraga gleda celu listu, bez obzira na izabrani filter.
  const filtered = users.filter((user) =>
    q
      ? user.username.toLowerCase().includes(q)
      : (statusByUser.get(user.username) ?? "todo") === filter
  );

  if (sortAlpha) {
    filtered.sort((a, b) => a.username.localeCompare(b.username));
  } else if (hasDates) {
    filtered.sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0));
  }

  const dotClass = {
    ink: "bg-mist",
    warn: "bg-warn",
    fan: "bg-fan",
    signal: "bg-signal",
  }[accent];

  const filters: { key: Filter; label: string }[] = [
    { key: "todo", label: t.results.toReview },
    { key: "done", label: t.results.done },
    { key: "keep", label: t.results.keep },
    { key: "gone", label: t.results.gone },
  ];

  const actions = [
    { status: "done", label: t.results.markDone, Icon: Check, color: "hover:text-signal" },
    { status: "keep", label: t.results.markKeep, Icon: Heart, color: "hover:text-fan" },
    { status: "gone", label: t.results.markGone, Icon: UserX, color: "hover:text-warn" },
  ] as const;

  const actionClass =
    "inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-xs text-mist transition-colors";

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line py-14 text-center text-sm text-mist">
        {emptyListMessage}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs text-mist">
        <span>
          {t.results.progress}: {reviewed} / {users.length}
        </span>
        {reviewed > 0 && (
          <button type="button" onClick={() => setConfirmReset(true)} className="underline hover:text-ink">
            {t.results.resetMarks}
          </button>
        )}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel-hi">
        <div
          className="h-full bg-signal transition-all"
          style={{ width: `${(reviewed / users.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist"
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder={t.results.searchPlaceholder}
            className="w-full rounded-full border border-line bg-panel py-2.5 pl-9 pr-4 text-sm outline-none focus:border-signal"
          />
        </div>
        <button
          type="button"
          onClick={() => setSortAlpha((value) => !value)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-2.5 text-xs font-medium text-mist transition-colors hover:text-ink"
        >
          <ArrowUpDown size={13} />
          {sortAlpha
            ? t.results.sortAlpha
            : hasDates
              ? t.results.sortRecent
              : t.results.sortExport}
        </button>
      </div>

      {!q && (
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={filter === item.key}
              onClick={() => {
                setFilter(item.key);
                setLimit(PAGE_SIZE);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                filter === item.key
                  ? "border-ink text-ink"
                  : "border-line text-mist hover:text-ink"
              )}
            >
              {item.label} ({counts[item.key]})
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="mt-8 text-center text-sm text-mist">
          {!q && filter === "todo" ? t.results.allReviewed : t.results.empty}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {filtered.slice(0, limit).map((user) => {
            const status = statusByUser.get(user.username);

            return (
              <li
                key={user.username}
                className={cn(
                  "flex flex-col gap-2 px-4 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between",
                  lastOpened === user.username ? "bg-panel-hi" : "bg-panel"
                )}
              >
                <a
                  href={user.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setLastOpened(user.username)}
                  title={t.results.openProfile}
                  className="flex min-w-0 items-center gap-3 hover:text-signal"
                >
                  <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClass)} />
                  <Avatar username={user.username} />
                  <span className="truncate font-mono text-sm">@{user.username}</span>
                  <ExternalLink size={13} className="shrink-0 text-mist" />
                </a>

                <div className="flex shrink-0 flex-wrap gap-1.5">
                  {status ? (
                    <button
                      type="button"
                      onClick={() => setStatus(user.username, null)}
                      className={cn(actionClass, "hover:text-ink")}
                    >
                      <Undo2 size={13} />
                      {t.results.undo}
                    </button>
                  ) : (
                    actions.map(({ status, label, Icon, color }) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatus(user.username, status)}
                        className={cn(actionClass, color)}
                      >
                        <Icon size={13} />
                        {label}
                      </button>
                    ))
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((value) => value + PAGE_SIZE)}
          className="mt-4 w-full rounded-full border border-line bg-panel py-2.5 text-sm text-mist hover:text-ink"
        >
          {t.results.showMore} ({filtered.length - limit})
        </button>
      )}

      {confirmReset && (
        <ConfirmDialog
          title={t.results.resetTitle}
          description={t.results.resetConfirm}
          confirmLabel={t.results.resetMarks}
          cancelLabel={t.results.cancel}
          onConfirm={resetStatuses}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  );
}
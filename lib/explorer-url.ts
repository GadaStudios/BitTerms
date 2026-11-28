"use client";

/**
 * A tiny external store for the explorer URL state (`?term=` / `?letter=`).
 *
 * Using a store instead of `useSearchParams` inside the big list component
 * keeps the full term list in the static HTML (only the leaf bridge below
 * suspends), while back/forward navigation still works.
 */
export type ExplorerUrlState = {
  term: string;
  letter: string | null;
};

const EMPTY: ExplorerUrlState = { term: "", letter: null };

let state: ExplorerUrlState = EMPTY;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readFromLocation(): ExplorerUrlState {
  if (typeof window === "undefined") return EMPTY;

  const params = new URLSearchParams(window.location.search);
  const term = (params.get("term") ?? "").trim().toLowerCase();
  const rawLetter = params.get("letter");
  const letter = rawLetter && rawLetter !== "all" ? rawLetter : null;

  return { term, letter };
}

function isEqual(a: ExplorerUrlState, b: ExplorerUrlState) {
  return a.term === b.term && a.letter === b.letter;
}

export function getExplorerUrlState() {
  return state;
}

export function getServerExplorerUrlState() {
  return EMPTY;
}

export function subscribeExplorerUrl(listener: () => void) {
  listeners.add(listener);

  const onPopState = () => {
    const next = readFromLocation();
    if (!isEqual(next, state)) {
      state = next;
      emit();
    }
  };

  window.addEventListener("popstate", onPopState);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("popstate", onPopState);
    }
  };
}

/** Pull the current URL into the store (used by the search-params bridge). */
export function syncExplorerUrlFromLocation() {
  const next = readFromLocation();
  if (!isEqual(next, state)) {
    state = next;
    emit();
  }
}

export function setExplorerUrlState(next: ExplorerUrlState) {
  if (!isEqual(next, state)) {
    state = next;
    emit();
  }
}

/** Updates the URL without a server navigation. */
export function pushExplorerUrl(next: ExplorerUrlState) {
  setExplorerUrlState(next);

  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  if (next.term) params.set("term", next.term);
  else params.delete("term");
  if (next.letter) params.set("letter", next.letter);
  else params.delete("letter");

  const query = params.toString();
  window.history.pushState(
    null,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`,
  );
}

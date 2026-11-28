"use client";

import React from "react";

/**
 * One passive scroll listener shared by every consumer of a threshold.
 * Components only re-render when the boolean actually flips.
 */
const subscribers = new Map<number, Set<() => void>>();
let listening = false;
let frame = 0;

function notify() {
  frame = 0;
  for (const listeners of subscribers.values()) {
    for (const listener of listeners) listener();
  }
}

function onScroll() {
  if (frame) return;
  frame = window.requestAnimationFrame(notify);
}

function subscribe(threshold: number, listener: () => void) {
  let listeners = subscribers.get(threshold);
  if (!listeners) {
    listeners = new Set();
    subscribers.set(threshold, listeners);
  }
  listeners.add(listener);

  if (!listening) {
    window.addEventListener("scroll", onScroll, { passive: true });
    listening = true;
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) subscribers.delete(threshold);
    if (subscribers.size === 0 && listening) {
      window.removeEventListener("scroll", onScroll);
      listening = false;
    }
  };
}

export function useScrollThreshold(threshold: number): boolean {
  const getSnapshot = React.useCallback(
    () => (typeof window === "undefined" ? false : window.scrollY > threshold),
    [threshold],
  );

  return React.useSyncExternalStore(
    React.useCallback(
      (listener: () => void) => subscribe(threshold, listener),
      [threshold],
    ),
    getSnapshot,
    () => false,
  );
}

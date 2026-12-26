import { useEffect, useState, useSyncExternalStore } from "react";
import { ApiError } from "./api";

/** Which email: they don't wait for each other */
type Kind = "confirm" | "reset" | "code";

/** The same of ARTA.SSO, which is who refuses. This only shows it */
const WAIT_SECONDS = 60;

const ends = new Map<string, number>();
const listeners = new Set<() => void>();
const placeOf = (kind: Kind, who: string | null | undefined) =>
  `${kind} ${who?.trim().toLowerCase()}`;

export const emailWait = {
  /** After an email that was sent. */
  start(kind: Kind, who: string | null | undefined, seconds = WAIT_SECONDS) {
    ends.set(placeOf(kind, who), Date.now() + seconds * 1000);
    listeners.forEach((listener) => listener());
  },
  /** The server knows of emails that this page doesn't, such as before opening it again. */
  learn(kind: Kind, who: string | null | undefined, error: Error) {
    if (error instanceof ApiError && error.seconds) {
      this.start(kind, who, error.seconds);
    }
  },
  left(kind: Kind, who: string | null | undefined): number {
    const end = ends.get(placeOf(kind, who)) ?? 0;
    return Math.max(0, Math.ceil((end - Date.now()) / 1000));
  },
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** How many seconds until another one can be asked for. */
export function useEmailWait(
  kind: Kind,
  who: string | null | undefined
): number {
  const left = useSyncExternalStore(
    subscribe,
    () => emailWait.left(kind, who),
    () => 0
  );
  const [, tick] = useState(0);
  const isWaiting = left > 0;
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(() => tick((times) => times + 1), 500);
    return () => clearInterval(timer);
  }, [isWaiting]);
  return left;
}

/** 0:42 */
export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

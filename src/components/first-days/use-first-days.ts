"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { FIRST_DAYS_STORAGE_KEY, toFirstDaysIds, withFirstDaysItem } from "@/lib/first-days";
import { updateLearner, useLearner } from "@/lib/use-learner";

const CHANGE_EVENT = "bd:first-days-change";

let merging = false;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(FIRST_DAYS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return toFirstDaysIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

function write(ids: string[]): boolean {
  try {
    if (ids.length > 0) window.localStorage.setItem(FIRST_DAYS_STORAGE_KEY, JSON.stringify(ids));
    else window.localStorage.removeItem(FIRST_DAYS_STORAGE_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

async function save(ids: string[], done: boolean): Promise<boolean> {
  try {
    const response = await fetch("/api/user/first-days", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, done }),
      keepalive: true,
    });
    return response.ok;
  } catch {
    return false;
  }
}

function applyToAccount(ids: string[], done: boolean) {
  updateLearner((me) => ({ ...me, firstDays: withFirstDaysItem(me.firstDays, ids, done) }));
}

async function mergeDeviceIntoAccount(ids: string[]) {
  if (merging) return;
  merging = true;
  if (await save(ids, true)) {
    applyToAccount(ids, true);
    write([]);
  }
  merging = false;
}

export function useFirstDays() {
  const { status, me } = useLearner();
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const deviceIds = useMemo(() => parse(raw), [raw]);
  const [saveFailed, setSaveFailed] = useState(false);
  const signedIn = status === "signedIn" && me !== null;

  useEffect(() => {
    if (signedIn && deviceIds.length > 0) void mergeDeviceIntoAccount(deviceIds);
  }, [signedIn, deviceIds]);

  const toggle = useCallback(
    async (id: string, done: boolean) => {
      setSaveFailed(false);
      if (!signedIn) {
        if (!write(withFirstDaysItem(parse(readRaw()), [id], done))) setSaveFailed(true);
        return;
      }
      applyToAccount([id], done);
      if (await save([id], done)) {
        applyToAccount([id], done);
      } else {
        applyToAccount([id], !done);
        setSaveFailed(true);
      }
    },
    [signedIn]
  );

  return {
    done: signedIn ? me.firstDays : deviceIds,
    completedLessonIds: signedIn ? me.completedLessonIds : [],
    ready: status !== "loading",
    signedIn,
    saveFailed,
    toggle,
  };
}

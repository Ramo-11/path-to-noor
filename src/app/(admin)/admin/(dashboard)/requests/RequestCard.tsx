"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  HELP_STATUSES,
  type ContactMethod,
  type Gender,
  type HelpKind,
  type HelpStatus,
  type KitItem,
  type SpeakWith,
} from "@/lib/help-request-types";
import { KIND_LABELS, METHOD_LABELS, STATUS_LABELS } from "./labels";

export interface RequestRow {
  id: string;
  kind: HelpKind;
  status: HelpStatus;
  locale: "en" | "ar" | "es";
  name: string;
  contactMethod: ContactMethod;
  contact: string;
  speakWith?: SpeakWith;
  gender?: Gender;
  items?: KitItem[];
  readingLanguage?: string;
  city?: string;
  country?: string;
  address?: string;
  message?: string;
  adminNote: string;
  mentorId: string;
  handledBy: string;
  createdAt: string;
  updatedAt: string;
}

interface MentorOption {
  id: string;
  name: string;
  email: string;
}

const LANGUAGES = { en: "English", ar: "Arabic", es: "Spanish" };
const SPEAK_WITH_LABELS = { any: "No preference", man: "A man", woman: "A woman" };
const ITEM_LABELS = { quran: "Quran", kit: "Welcome kit" };
const HREF = { email: "mailto:", call: "tel:", text: "sms:" };

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const label = "mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300";

export function RequestCard({ row, mentors }: { row: RequestRow; mentors: MentorOption[] }) {
  const router = useRouter();
  const id = useId();
  const [status, setStatus] = useState(row.status);
  const [note, setNote] = useState(row.adminNote);
  const [mentorId, setMentorId] = useState(row.mentorId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const changed = status !== row.status || note !== row.adminNote || mentorId !== row.mentorId;
  const target = row.contactMethod === "email" ? row.contact : row.contact.replace(/[^\d+]/g, "");
  const facts: Array<[string, string | undefined]> = [
    ["Would like to talk with", row.speakWith && SPEAK_WITH_LABELS[row.speakWith]],
    ["Gender", row.gender && (row.gender === "male" ? "Man" : "Woman")],
    ["Asked for", row.items?.map((item) => ITEM_LABELS[item]).join(" and ")],
    ["Reads best in", row.readingLanguage],
    ["Location", [row.city, row.country].filter(Boolean).join(", ")],
    ["Mailing address", row.address],
    ["Site language", LANGUAGES[row.locale]],
  ];

  async function send(method: "PUT" | "DELETE") {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/requests/${row.id}`, {
        method,
        ...(method === "PUT"
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                updatedAt: row.updatedAt,
                status,
                adminNote: note,
                ...(row.kind === "mentor" ? { mentorId: mentorId || null } : {}),
              }),
            }
          : {}),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message ?? "The change was not saved. Try again.");
        if (res.status === 409 || res.status === 404) router.refresh();
        return;
      }
      router.refresh();
    } catch {
      setError("The change was not saved. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-semibold break-words text-slate-900 dark:text-white">{row.name}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400" suppressHydrationWarning>
          {KIND_LABELS[row.kind]}, {new Date(row.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
        </p>
      </div>
      <p className="mt-1 text-sm break-words text-slate-700 dark:text-slate-300">
        {METHOD_LABELS[row.contactMethod]}:{" "}
        <a href={HREF[row.contactMethod] + target} className="font-medium text-primary-600 underline dark:text-primary-300">
          {row.contact}
        </a>
      </p>

      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {facts.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt className="text-slate-500 dark:text-slate-400">{name}</dt>
              <dd className="whitespace-pre-line break-words text-slate-900 dark:text-white">{value}</dd>
            </div>
          ) : null
        )}
      </dl>
      {row.message ? (
        <p
          dir="auto"
          className="mt-4 rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-wrap break-words text-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
        >
          {row.message}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
        <div>
          <label htmlFor={`${id}-status`} className={label}>
            Status
          </label>
          <select
            id={`${id}-status`}
            value={status}
            onChange={(e) => setStatus(e.target.value as HelpStatus)}
            className={field}
          >
            {HELP_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        {row.kind === "mentor" ? (
          <div>
            <label htmlFor={`${id}-mentor`} className={label}>
              Mentor
            </label>
            <select
              id={`${id}-mentor`}
              value={mentorId}
              onChange={(e) => {
                setMentorId(e.target.value);
                if (e.target.value && status === "new") setStatus("in_progress");
              }}
              className={field}
              aria-describedby={`${id}-mentor-note`}
            >
              <option value="">Not matched yet</option>
              {row.mentorId && !mentors.some((m) => m.id === row.mentorId) ? (
                <option value={row.mentorId}>A mentor who is no longer active</option>
              ) : null}
              {mentors.map((mentor) => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name} ({mentor.email})
                </option>
              ))}
            </select>
            <p id={`${id}-mentor-note`} className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Saving a new match emails the mentor, who then sees this name, email and message.
            </p>
          </div>
        ) : null}
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-note`} className={label}>
            Team note
          </label>
          <textarea
            id={`${id}-note`}
            rows={2}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={field}
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy || !changed}
          onClick={() => send("PUT")}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {busy ? "Saving" : "Save"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(true)}
          className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-950/30"
        >
          Delete
        </button>
        {row.handledBy ? (
          <p className="ms-auto text-xs text-slate-500 dark:text-slate-400">Last updated by {row.handledBy}</p>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this request?"
        message={`Everything ${row.name} sent will be removed for good.`}
        confirmLabel="Delete"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          void send("DELETE");
        }}
      />
    </li>
  );
}

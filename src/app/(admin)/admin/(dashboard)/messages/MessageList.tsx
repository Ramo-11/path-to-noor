"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { adminCall } from "../users/api";

export interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "answered";
  answeredBy: string | null;
  createdAt: string;
}

const buttonClass =
  "px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50";

export function MessageList({ rows, emptyText }: { rows: MessageRow[]; emptyText: string }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<MessageRow | null>(null);

  async function run(id: string, method: "PATCH" | "DELETE", body?: unknown) {
    setBusyId(id);
    setError("");
    const result = await adminCall(`/api/admin/messages/${id}`, method, body);
    setBusyId(null);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong. Please try again.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      {error ? (
        <p role="alert" className="mb-4 px-4 py-3 rounded-lg text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-slate-500 dark:text-slate-400">
          {emptyText}
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <p className="font-medium text-slate-900 dark:text-white break-words">{row.subject}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 break-words">
                {row.name}, {row.email}, <time dateTime={row.createdAt} suppressHydrationWarning>{new Date(row.createdAt).toLocaleString()}</time>
              </p>
              <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
                {row.message}
              </p>
              {row.answeredBy ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Answered by {row.answeredBy}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <a
                  href={`mailto:${encodeURIComponent(row.email)}?subject=${encodeURIComponent(`Re: ${row.subject}`)}`}
                  className="px-3 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
                >
                  Reply by email
                </a>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => run(row.id, "PATCH", { status: row.status === "open" ? "answered" : "open" })}
                  className={buttonClass}
                >
                  {row.status === "open" ? "Mark answered" : "Move back to waiting"}
                </button>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => setDeleting(row)}
                  className={buttonClass}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this message?"
        message={`The message from ${deleting?.name ?? ""} will be removed for good.`}
        confirmLabel="Delete"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const row = deleting;
          setDeleting(null);
          if (row) run(row.id, "DELETE");
        }}
      />
    </>
  );
}

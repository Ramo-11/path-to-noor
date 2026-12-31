"use client";

import { FormEvent, useId, useState } from "react";
import type { LaunchInfo, LocaleText, SundayClassInfo } from "@/lib/launch-info-types";

const LOCALES = [
  { code: "en", name: "English" },
  { code: "ar", name: "Arabic" },
  { code: "es", name: "Spanish" },
] as const;

const COMMON_ZONES = [
  "America/Indiana/Indianapolis",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 aria-invalid:border-red-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const labelClass = "mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300";
const cardClass =
  "rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; className: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode;
}

function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children({
        id,
        className: inputClass,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note ? (
        <p
          id={`${id}-note`}
          className={`mt-1 text-xs ${error ? "text-red-700 dark:text-red-300" : "text-slate-500 dark:text-slate-400"}`}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}

function NoteFields({ value, onChange }: { value: LocaleText; onChange: (value: LocaleText) => void }) {
  return LOCALES.map(({ code, name }) => (
    <Field key={code} label={`Note in ${name} (optional)`}>
      {(props) => (
        <textarea
          {...props}
          rows={2}
          maxLength={500}
          dir={code === "ar" ? "rtl" : "ltr"}
          value={value[code]}
          onChange={(e) => onChange({ ...value, [code]: e.target.value })}
        />
      )}
    </Field>
  ));
}

export function LaunchInfoForm({ initial, timeZones }: { initial: LaunchInfo; timeZones: string[] }) {
  const [info, setInfo] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { sundayClass, kit } = info;

  function setClass(change: Partial<SundayClassInfo>) {
    setResult(null);
    setInfo((prev) => ({ ...prev, sundayClass: { ...prev.sundayClass, ...change } }));
  }

  function setKit(change: Partial<LaunchInfo["kit"]>) {
    setResult(null);
    setInfo((prev) => ({ ...prev, kit: { ...prev.kit, ...change } }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setResult(null);
    try {
      const res = await fetch("/api/admin/sunday-class", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(info),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setResult({ ok: true, text: "Saved. The public pages now show these details." });
      } else {
        setErrors(data?.fieldErrors ?? {});
        setResult({ ok: false, text: data?.message ?? "The changes could not be saved. Try again." });
      }
    } catch {
      setResult({ ok: false, text: "The changes could not be saved. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  const zones = [...new Set([sundayClass.timeZone, ...COMMON_ZONES, ...timeZones])];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className={cardClass}>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Sunday class</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Start time"
            hint="Leave empty to show that the time is not posted yet."
            error={errors["sundayClass.startTime"]}
          >
            {(props) => (
              <input
                {...props}
                type="time"
                value={sundayClass.startTime}
                onChange={(e) => setClass({ startTime: e.target.value })}
              />
            )}
          </Field>
          <Field label="Length in minutes" error={errors["sundayClass.durationMinutes"]}>
            {(props) => (
              <input
                {...props}
                type="number"
                min={15}
                max={480}
                value={sundayClass.durationMinutes || ""}
                onChange={(e) => setClass({ durationMinutes: Number(e.target.value) })}
              />
            )}
          </Field>
          <Field label="Time zone" error={errors["sundayClass.timeZone"]}>
            {(props) => (
              <select
                {...props}
                value={sundayClass.timeZone}
                onChange={(e) => setClass({ timeZone: e.target.value })}
              >
                {zones.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Place (optional)" hint="An address, or the name of the online meeting.">
            {(props) => (
              <input
                {...props}
                maxLength={200}
                value={sundayClass.place}
                onChange={(e) => setClass({ place: e.target.value })}
              />
            )}
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Joining link (optional)"
              hint="Anyone can see this link, so turn on the waiting room in your meeting settings."
              error={errors["sundayClass.joinUrl"]}
            >
              {(props) => (
                <input
                  {...props}
                  type="url"
                  dir="ltr"
                  placeholder="https://"
                  value={sundayClass.joinUrl}
                  onChange={(e) => setClass({ joinUrl: e.target.value.trim() })}
                />
              )}
            </Field>
          </div>
          <div className="space-y-4 sm:col-span-2">
            <NoteFields value={sundayClass.note} onChange={(note) => setClass({ note })} />
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Quran and welcome kit</h2>
        <label className="mt-4 flex items-center gap-2.5 text-sm text-slate-900 dark:text-white">
          <input
            type="checkbox"
            className="size-5"
            checked={kit.open}
            onChange={(e) => setKit({ open: e.target.checked })}
          />
          Accept requests
        </label>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Use the note to say what the kit includes, where you send it, and how long it takes.
        </p>
        <div className="mt-4 space-y-4">
          <NoteFields value={kit.note} onChange={(note) => setKit({ note })} />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {saving ? "Saving" : "Save"}
        </button>
        {result ? (
          <p
            role={result.ok ? "status" : "alert"}
            className={`text-sm ${result.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}
          >
            {result.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}

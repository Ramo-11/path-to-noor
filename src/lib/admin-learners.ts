import "server-only";

import type { PipelineStage, Types } from "mongoose";
import { connectDB } from "@/db/connection";
import { MentorRequest } from "@/db/models/MentorRequest";
import { User } from "@/db/models/User";
import { VERIFICATION_LAUNCH } from "@/app/api/admin/users/_lib/shared";
import { getPathOutlines } from "@/lib/learning";

const DAY_MS = 24 * 60 * 60 * 1000;
export const QUIET_DAYS = 14;
export const NOT_STARTED_DAYS = 7;

export const LEARNER_FILTERS = ["all", "active", "quiet", "not_started", "waiting"] as const;
export type LearnerFilter = (typeof LEARNER_FILTERS)[number];

export interface LearnerRow {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  lastActiveAt: string | null;
  lessonsDone: number;
  path: { title: string; done: number; total: number } | null;
  mentor: "matched" | "waiting" | "none";
  mentorName: string | null;
}

const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

function baseStages(newMuslimsOnly: boolean): PipelineStage[] {
  const and: Record<string, unknown>[] = [
    { $or: [{ emailVerified: { $type: "date" } }, { createdAt: { $lt: VERIFICATION_LAUNCH } }] },
    { userType: { $ne: "mentor" } },
  ];
  if (newMuslimsOnly) and.push({ $or: [{ userType: "revert" }, { track: "new" }] });
  return [
    { $match: { role: "user", isActive: true, $and: and } },
    {
      $project: {
        name: 1,
        email: 1,
        createdAt: 1,
        assignedMentorId: 1,
        completed: { $ifNull: ["$progress.lessonId", []] },
        lessonsDone: { $size: { $ifNull: ["$progress", []] } },
        lastActiveAt: {
          $max: [
            "$lastLoginAt",
            { $max: "$progress.completedAt" },
            { $max: "$quizResults.completedAt" },
          ],
        },
      },
    },
  ];
}

function conditions(waitingIds: unknown[]): Record<LearnerFilter, Record<string, unknown>> {
  return {
    all: {},
    active: { lastActiveAt: { $gte: daysAgo(QUIET_DAYS) } },
    quiet: { lessonsDone: { $gt: 0 }, lastActiveAt: { $lt: daysAgo(QUIET_DAYS) } },
    not_started: { lessonsDone: 0, createdAt: { $lt: daysAgo(NOT_STARTED_DAYS) } },
    waiting: { _id: { $in: waitingIds } },
  };
}

export async function getLearnerCounts(newMuslimsOnly: boolean): Promise<Record<LearnerFilter, number>> {
  await connectDB();
  const waitingIds = await MentorRequest.distinct("revertId", { status: "pending" });
  const byFilter = conditions(waitingIds);
  const [facets] = await User.aggregate([
    ...baseStages(newMuslimsOnly),
    {
      $facet: Object.fromEntries(
        LEARNER_FILTERS.map((key) => [key, [{ $match: byFilter[key] }, { $count: "n" }]])
      ),
    } as PipelineStage,
  ]);
  return Object.fromEntries(
    LEARNER_FILTERS.map((key) => [key, facets?.[key]?.[0]?.n ?? 0])
  ) as Record<LearnerFilter, number>;
}

interface LearnerDoc {
  _id: Types.ObjectId;
  name: string;
  email: string;
  createdAt: Date;
  assignedMentorId?: Types.ObjectId;
  completed: unknown[];
  lessonsDone: number;
  lastActiveAt?: Date | null;
}

export async function getLearners(options: {
  newMuslimsOnly: boolean;
  filter: LearnerFilter;
  search?: string;
  page: number;
  limit: number;
}): Promise<{ rows: LearnerRow[]; total: number }> {
  await connectDB();
  const waitingIds = await MentorRequest.distinct("revertId", { status: "pending" });
  const match: Record<string, unknown> = { ...conditions(waitingIds)[options.filter] };
  if (options.search) {
    const text = options.search.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    match.$or = [
      { name: { $regex: text, $options: "i" } },
      { email: { $regex: text, $options: "i" } },
    ];
  }

  const [[result], outlines] = await Promise.all([
    User.aggregate<{ rows: LearnerDoc[]; total: Array<{ n: number }> }>([
      ...baseStages(options.newMuslimsOnly),
      { $match: match },
      {
        $facet: {
          rows: [
            { $sort: { lastActiveAt: -1, createdAt: -1, _id: -1 } },
            { $skip: (options.page - 1) * options.limit },
            { $limit: options.limit },
          ],
          total: [{ $count: "n" }],
        },
      },
    ]),
    getPathOutlines({ isGuest: false }),
  ]);

  const docs = result?.rows ?? [];
  const mentors = await User.find({
    _id: { $in: docs.flatMap((d) => (d.assignedMentorId ? [d.assignedMentorId] : [])) },
  })
    .select("name")
    .lean();
  const mentorNames = new Map(mentors.map((m) => [m._id.toString(), m.name]));
  const waiting = new Set(waitingIds.map(String));

  const rows = docs.map((doc): LearnerRow => {
    const completed = new Set(doc.completed.map(String));
    let path: LearnerRow["path"] = null;
    for (const outline of outlines) {
      const done = outline.steps.reduce(
        (sum, step) => sum + step.lessons.filter((lesson) => completed.has(lesson.id)).length,
        0
      );
      if (done > (path?.done ?? 0)) path = { title: outline.title.en, done, total: outline.totalLessons };
    }
    const id = doc._id.toString();
    const mentorName = doc.assignedMentorId
      ? mentorNames.get(doc.assignedMentorId.toString()) ?? null
      : null;
    return {
      id,
      name: doc.name,
      email: doc.email,
      joinedAt: doc.createdAt.toISOString(),
      lastActiveAt: doc.lastActiveAt ? doc.lastActiveAt.toISOString() : null,
      lessonsDone: doc.lessonsDone,
      path,
      mentor: mentorName ? "matched" : waiting.has(id) ? "waiting" : "none",
      mentorName,
    };
  });

  return { rows, total: result?.total?.[0]?.n ?? 0 };
}

export interface NewestLearner {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
}

export async function getNewestLearners(limit = 5): Promise<{ week: number; newest: NewestLearner[] }> {
  await connectDB();
  const filter = {
    role: "user" as const,
    $or: [{ emailVerified: { $type: "date" as const } }, { createdAt: { $lt: VERIFICATION_LAUNCH } }],
  };
  const [week, users] = await Promise.all([
    User.countDocuments({ ...filter, createdAt: { $gte: daysAgo(7) } }),
    User.find(filter).select("name email createdAt").sort({ createdAt: -1, _id: -1 }).limit(limit).lean(),
  ]);
  return {
    week,
    newest: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      joinedAt: u.createdAt.toISOString(),
    })),
  };
}

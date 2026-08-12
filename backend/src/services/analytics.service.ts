import { prisma } from "@/config/db.js";
import { ForbiddenError } from "@/errors/app.error.js";
import { Prisma } from "@/generated/prisma/client.js";

export type TasksCompletedInput = {
  userId: string;
  workspaceId: string;
  /** Start of the first day to report, as an absolute instant. Inclusive. */
  from: Date;
  /** Start of the last day to report, as an absolute instant. Inclusive. */
  to: Date;
};

type completedByDayRow = {
  date: Date;
  count: number;
};

/**
 * Tasks completed per day across one workspace.
 *
 * The buckets are the caller's own days, not the database's. `from` and `to`
 * arrive as the instants of local midnight, and every bucket is one interval
 * step from `from` — so the server never has to know the viewer's time zone,
 * and a task finished at 00:30 in Lagos lands on the Lagos day rather than the
 * UTC one. The one place this bends is a DST change inside the range, which
 * moves a boundary by an hour; for the week the dashboard asks for, that is a
 * task shifting between two adjacent days at most.
 *
 * Personal workspaces need no special case: a personal workspace has one
 * member, so "everything completed in this workspace" already is "everything I
 * completed".
 */
export const fetchTasksCompletedService = async ({
  userId,
  workspaceId,
  from,
  to,
}: TasksCompletedInput) => {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: { id: true },
  });

  if (!membership) throw new ForbiddenError("No workspace access");

  // generate_series supplies the days, so the result is dense: a day nobody
  // finished anything on comes back as 0 rather than going missing and leaving
  // the client to work out which days it never heard about.
  //
  // Every condition on Task sits in the ON clause rather than a WHERE. In a
  // WHERE they would discard the generated rows that matched no task, which is
  // exactly the LEFT JOIN degenerating into an INNER one and the zero days
  // disappearing again.
  //
  // The EXISTS is the same gate the rest of the API applies: workspace
  // membership alone does not grant a project's tasks, so a count that ignored
  // project membership would leak how much work is happening on boards the
  // caller cannot open. Project-less tasks belong to the workspace directly and
  // have no second gate to pass.
  const completedByDay = Prisma.sql`
    SELECT
      d."day" AS "date",
      COUNT(t."id")::int AS "count"
    FROM generate_series(
      ${from}::timestamptz,
      ${to}::timestamptz,
      '1 day'::interval
    ) AS d("day")
    LEFT JOIN "Task" t
      ON t."workspaceId" = ${workspaceId}
     AND t."completedAt" >= d."day"
     AND t."completedAt" < d."day" + '1 day'::interval
     AND (
       t."projectId" IS NULL
       OR EXISTS (
         SELECT 1
         FROM "ProjectMember" pm
         WHERE pm."projectId" = t."projectId"
           AND pm."userId" = ${userId}
       )
     )
    GROUP BY d."day"
    ORDER BY d."day"
  `;

  const rows = await prisma.$queryRaw<completedByDayRow[]>(completedByDay);

  return rows.map((row) => ({
    date: row.date.toISOString(),
    count: row.count,
  }));
};

import z from "zod";

// The analytics reads hang off a workspace the same way tasks do: the workspace
// is the one parent every task is guaranteed to have.
export const analyticsWorkspaceParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
});

export type AnalyticsWorkspaceParams = z.infer<
  typeof analyticsWorkspaceParamsValidator
>;

// A hard ceiling on how many day buckets one request can ask for. The response
// is dense — every day in the range comes back, zeros included — so the range
// is what bounds the payload, and without a cap a client could ask for a
// decade and get 3650 rows. A year is far past any view the dashboard offers.
export const MAX_ANALYTICS_RANGE_DAYS = 366;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const tasksCompletedQueryValidator = z
  .object({
    // Both required, and both absolute instants rather than plain dates. The
    // client owns the week boundaries because only it knows the viewer's time
    // zone: "Sunday" starts at a different instant in Lagos than in Los
    // Angeles, and a server that guessed would draw the wrong week for someone.
    from: z.iso
      .datetime({
        offset: true,
        error: "from must be an ISO 8601 date-time",
      })
      .transform((value) => new Date(value)),
    to: z.iso
      .datetime({
        offset: true,
        error: "to must be an ISO 8601 date-time",
      })
      .transform((value) => new Date(value)),
  })
  .refine(({ from, to }) => from <= to, {
    error: "from must be on or before to",
    path: ["from"],
  })
  .refine(({ from, to }) => to.getTime() - from.getTime() <= MAX_ANALYTICS_RANGE_DAYS * MS_PER_DAY, {
    error: `Range must span at most ${MAX_ANALYTICS_RANGE_DAYS} days`,
    path: ["to"],
  });

export type TasksCompletedQuery = z.infer<typeof tasksCompletedQueryValidator>;

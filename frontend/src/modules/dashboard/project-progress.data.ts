/**
 * Placeholder data for the Project Progress gauge.
 *
 * Shaped the way a dashboard progress endpoint should answer, so wiring the
 * real one means replacing `buildProjectProgress` and nothing else. The three
 * buckets map onto flowdo's task statuses: `done` is completed, `in_progress`
 * is in progress, and everything still waiting — `to_do` plus `on_hold` — is
 * pending.
 */

export type ProgressSegmentId = 'completed' | 'ongoing';

export type ProgressSegment = {
  id: ProgressSegmentId;
  label: string;
  value: number;
};

export type ProjectProgress = {
  segments: ProgressSegment[];
  total: number;
  /** Completed as a whole-number percentage of the total. */
  percent: number;
};

// Fixed rather than random: a gauge that reshuffled on every render would make
// the card impossible to eyeball against a design, or to assert in a spec.
const PLACEHOLDER = {
  completed: 34,
  // Everything not finished, in one bucket: `in_progress` plus the work still
  // queued in `to_do` and `on_hold`. Two segments split the ring cleanly into
  // done and not-done, which is what the striped half is saying.
  ongoing: 49,
} as const;

export const buildProjectProgress = (): ProjectProgress => {
  const segments: ProgressSegment[] = [
    { id: 'completed', label: 'Completed', value: PLACEHOLDER.completed },
    { id: 'ongoing', label: 'Ongoing', value: PLACEHOLDER.ongoing },
  ];

  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  return {
    segments,
    total,
    // Guarded so an empty workspace reads as 0% rather than NaN%.
    percent:
      total === 0 ? 0 : Math.round((PLACEHOLDER.completed / total) * 100),
  };
};

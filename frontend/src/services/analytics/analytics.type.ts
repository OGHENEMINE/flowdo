/**
 * One day bucket from the tasks-completed read.
 *
 * `date` is the ISO instant of that day's local midnight — the same boundary
 * the request asked for, echoed back — so rendering can format it directly
 * without re-deriving which day it meant.
 */
export interface TasksCompletedDay {
  date: string;
  count: number;
}

/**
 * The range is expressed as the two ends of the day series, both inclusive:
 * `from` is the start of the first day, `to` the start of the *last* day, not
 * the instant after it. Both are ISO strings carrying an offset, because the
 * backend buckets by the caller's own days rather than by UTC — it never has to
 * be told the time zone, only where the days begin.
 */
export interface FetchTasksCompletedParams {
  from: string;
  to: string;
}

export type FetchTasksCompletedResponse = TasksCompletedDay[];

/**
 * Turning a person into the strings a screen shows them as.
 *
 * These lived in `user-avatar.tsx` next to the component that first needed
 * them, which made the component file the import source for anything wanting a
 * display name — `fullNameOf` was already being pulled into the account menu
 * from there. Exporting non-components from a component file also costs Fast
 * Refresh, which is what `react-refresh/only-export-components` was flagging.
 */

/**
 * First letter of the first and last word — "Ada Lovelace" and
 * { firstname: "Ada", lastname: "Lovelace" } both give "AL". Middle names are
 * skipped rather than crammed in, so the fallback never exceeds two glyphs and
 * cannot overflow the circle.
 */
export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
};

/** Joins the parts the auth store holds, tolerating either being absent. */
export const fullNameOf = (
  firstname?: string | null,
  lastname?: string | null,
) => [firstname, lastname].filter(Boolean).join(" ").trim();

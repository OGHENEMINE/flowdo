import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { fullNameOf, initialsOf } from '@/utils/user-name';
import * as React from 'react';

/**
 * A person's avatar, initials and accessible name in one place.
 *
 * The three-part Radix composition plus a hand-rolled initials expression was
 * repeated at every call site, and drifted: the settings sidebar had "JD"
 * hardcoded rather than the signed-in user's initials, and two call sites had
 * byte-identical copies of the same full-name expression.
 *
 * Takes either a whole display name or its parts, because callers hold one or
 * the other — a workspace member arrives as `name`, the auth store as
 * firstname/lastname.
 */
export type UserAvatarProps = Omit<
  React.ComponentProps<typeof Avatar>,
  'children'
> & {
  /** A full display name — "Ada Lovelace". */
  name?: string | null;
  /** Or its parts, when that is what the caller holds. */
  firstname?: string | null;
  lastname?: string | null;
  src?: string | null;
  /** Shown when there is no name at all. */
  placeholder?: string;
};

export function UserAvatar({
  name,
  firstname,
  lastname,
  src,
  placeholder = '?',
  className,
  ...props
}: UserAvatarProps) {
  const displayName = (name || fullNameOf(firstname, lastname)).trim();
  const initials = initialsOf(displayName);

  return (
    <Avatar
      // Labelled as a single image rather than left to announce its initials:
      // a screen reader reading "AL" is noise, where the person's name is the
      // information the avatar is actually carrying.
      role="img"
      aria-label={displayName || undefined}
      className={cn('shrink-0', className)}
      {...props}
    >
      {/* alt is empty because the root above already carries the name — a
          non-empty alt here would announce the same person twice. */}
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback className="text-xs font-medium" aria-hidden="true">
        {initials || placeholder}
      </AvatarFallback>
    </Avatar>
  );
}

export default UserAvatar;

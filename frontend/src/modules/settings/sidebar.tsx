import { menuItems } from './data.tsx';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { ScrollArea } from '@radix-ui/react-scroll-area';
import { PenLine } from 'lucide-react';

const SettingSidebar = ({
  activePage,
  setActivePage,
}: {
  activePage: string;
  setActivePage: (page: string) => void;
}) => {
  const user = useAuthStore((state) => state.user);

  return (
    // Below `lg` this is the whole screen rather than a 2-of-10 column, so it
    // drops the panel treatment and reads as a plain list.
    <div className="lg:bg-card h-full rounded-xl max-lg:border-0 max-lg:bg-transparent max-lg:p-0 lg:border lg:border-slate-200/70 lg:p-5 lg:dark:border-neutral-800">
      <div className="max-lg:bg-card text-center max-lg:rounded-xl max-lg:border max-lg:border-slate-200/70 max-lg:p-5 max-lg:dark:border-neutral-800">
        <div className="relative mx-auto w-fit">
          <UserAvatar
            firstname={user?.firstname}
            lastname={user?.lastname}
            className="mx-auto size-20 border border-slate-200/70 lg:size-28 dark:border-neutral-800 [&_[data-slot=avatar-fallback]]:text-2xl"
          />
          <Button
            type="button"
            aria-label="Change profile photo"
            size="icon-sm"
            className="bg-primary hover:bg-primary absolute right-1 bottom-1 rounded-full text-white"
          >
            <PenLine className="size-4" />
          </Button>
        </div>
        <p className="mt-1 font-medium">
          {user?.firstname || user?.lastname
            ? `${user?.firstname} ${user?.lastname}`
            : 'N/A User'}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {user?.email ?? '---'}
        </p>
      </div>

      <ScrollArea>
        {/* A segmented control on a phone, a nav rail on a desktop. Same markup
            either way — only the row's chrome changes, so there is one source
            of truth for which section is current.

            Still a <nav> with aria-current rather than a tablist: these three
            switch a URL, and Security and Preferences each contain a real
            tablist of their own. The track borrows its shape from ui/tabs so
            the control reads as the app's segmented control, while the
            underline tabs inside a section stay visibly a level below it. */}
        <nav
          aria-label="Settings sections"
          className="max-lg:bg-muted mt-5 space-y-1 max-lg:flex max-lg:gap-0.5 max-lg:space-y-0 max-lg:rounded-lg max-lg:p-[3px]"
        >
          {menuItems.map((item) => {
            const isActive = item.label === activePage;

            return (
              <Button
                key={item.label}
                variant="ghost"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActivePage(item.label)}
                className={cn(
                  'group relative w-full cursor-pointer justify-start overflow-hidden',
                  'transition-all duration-200 ease-in-out',
                  // A segment on a phone: an equal share of the track, centred,
                  // and 44px tall so it is a real touch target.
                  'max-lg:min-h-11 max-lg:flex-1 max-lg:justify-center max-lg:rounded-md max-lg:border max-lg:border-transparent max-lg:bg-transparent max-lg:px-2',
                  {
                    // The raised chip, borrowed from ui/tabs. Elevation carries
                    // the state as well as colour does, so which section is
                    // current does not rest on hue alone.
                    //
                    // Dark mode needs its own chip, and ui/tabs supplies that
                    // too. `background` is near-black while the `muted` track
                    // is a mid grey, so the light-mode chip lands *darker* than
                    // what it sits on and the raised segment reads as a hole
                    // punched in the track. `input/30` is white at 15%, laid
                    // over the track, so the chip stays the lighter of the two
                    // in both themes and the elevation means the same thing.
                    //
                    // Both hover resets are spelled out, because a ghost Button
                    // hovers to `bg-accent` / `text-accent-foreground` and the
                    // current section has to survive the pointer. `accent` is
                    // the same oklch(0.97) as `muted`, so the chip dissolved
                    // into its own track; the label meanwhile dropped from
                    // primary to foreground. Neither shows on a phone, which is
                    // exactly why they were easy to leave broken.
                    'text-primary hover:text-primary max-lg:bg-background max-lg:hover:bg-background max-lg:dark:bg-input/30 max-lg:dark:hover:bg-input/30 font-medium max-lg:shadow-sm lg:rounded-md lg:hover:bg-transparent!':
                      isActive,
                    'text-muted-foreground/70 hover:bg-muted/50 hover:text-foreground font-normal max-lg:hover:bg-transparent':
                      !isActive,
                  }
                )}
              >
                {/* Rail only. Three segments split 343px on a phone, and
                    "Preferences" alone needs 85 of the 95 a segment has left
                    once the icon and its gutter are paid for — so the icon
                    costs the longest label its room. The text carries it. */}
                <item.icon
                  className={cn(
                    'mr-2 size-[18px] shrink-0 transition-all duration-200 max-lg:hidden',
                    isActive ? 'scale-110' : 'scale-100 group-hover:scale-105'
                  )}
                />

                <span className="truncate transition-all duration-200">
                  {item.label}
                </span>

                {!isActive && (
                  <span className="bg-primary/5 absolute inset-0 -z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                )}
              </Button>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );
};

export default SettingSidebar;

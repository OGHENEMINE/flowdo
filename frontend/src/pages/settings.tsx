import SettingSidebar from "@/modules/settings/sidebar";
import { menuItems } from "@/modules/settings/data.tsx/preference";
import { ScrollArea } from "@/components/ui/scroll-area";
import { parseAsStringLiteral, useQueryState } from "nuqs";

const SECTIONS = menuItems.map((item) => item.label) as unknown as readonly [
  string,
  ...string[],
];

const Settings = () => {
  /**
   * The section lives in the URL, not in component state, so it stays linkable
   * — the same thing the sub-tabs inside Security and Preferences already do
   * under `securityTab` and friends, which keeps the two levels alike.
   *
   * history: "replace", the nuqs default. Switching section is not navigation:
   * these three are peers on one screen at every width, and back should leave
   * Settings the way it does from any other page. The previous drill-down
   * pushed an entry per section, so browsing all three took four backs to get
   * out of a page that is one level deep.
   */
  const [section, setSection] = useQueryState(
    "section",
    parseAsStringLiteral(SECTIONS).withDefault(menuItems[0].label),
  );

  // A section is always showing, at every width. There is no "nothing chosen"
  // state now that the list and the content share one screen.
  const activeItem =
    menuItems.find((item) => item.label === section) ?? menuItems[0];

  return (
    <div className="flex h-full flex-col gap-4 lg:grid lg:grid-cols-10 lg:gap-4">
      {/*
        The section switcher. A nav rail beside the content on a desktop, a
        segmented control above it on a phone — both panes are on screen at
        every width now, so there is no back button and no history to unwind.
        Three sibling panels are a flat set; a drill-down promised depth this
        page does not have, and charged a navigation event for a switch that
        should read as instant.
      */}
      <div className="lg:col-span-2">
        <SettingSidebar activePage={activeItem.label} setActivePage={setSection} />
      </div>

      <div className="min-w-0 flex-1 lg:col-span-8">
        {/*
          Radix builds its scrollport child as `display: table; min-width: 100%`
          so that content can define the width for horizontal scrolling. Here
          that is backwards: the section is vertical, and a table sizes to its
          widest child, so at 375px the card grew to 389 and the overflow was
          clipped rather than scrolled — measurably off-screen with no scrollbar
          to say so. Forcing the wrapper back to block lets it take the width it
          is given. Scoped here rather than in the shared ScrollArea, where a
          genuinely horizontal scrollport would depend on the table behaviour.
        */}
        <ScrollArea className="[&>[data-slot=scroll-area-viewport]>div]:block!">
          <div className="max-w-2xl lg:max-h-[calc(100vh-160px)]">
            {activeItem.component}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default Settings;

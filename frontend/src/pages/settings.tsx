import { ScrollArea } from '@/components/ui/scroll-area';
import { menuItems } from '@/modules/settings/data.tsx';
import SettingSidebar from '@/modules/settings/sidebar';
import { parseAsStringLiteral, useQueryState } from 'nuqs';

const SECTIONS = menuItems.map((item) => item.label) as unknown as readonly [
  string,
  ...string[],
];

const Settings = () => {
  const [section, setSection] = useQueryState(
    'section',
    parseAsStringLiteral(SECTIONS).withDefault(menuItems[0].label)
  );

  const activeItem =
    menuItems.find((item) => item.label === section) ?? menuItems[0];

  return (
    <div className="flex h-full flex-col gap-4 lg:grid lg:grid-cols-10 lg:gap-4">
      <div className="lg:col-span-2">
        <SettingSidebar
          activePage={activeItem.label}
          setActivePage={setSection}
        />
      </div>

      <div className="min-w-0 flex-1 lg:col-span-8">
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

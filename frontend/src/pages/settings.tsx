import SettingSidebar from "@/modules/settings/sidebar";
import { useState } from "react";
import { menuItems } from "@/modules/settings/data.tsx/preference";
import { ScrollArea } from "@/components/ui/scroll-area";

const Settings = () => {
  const [activePage, setActivePage] = useState("Profile");
  const activeItem = menuItems.find((item) => item.label === activePage);
  const menu = activeItem?.component ?? null;

  return (
    <div className="grid grid-cols-10 gap-4 h-full">
      <SettingSidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="col-span-8 min-w-0">
        <ScrollArea>
          <div className="max-w-2xl max-h-[calc(100vh-160px)]">{menu}</div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default Settings;

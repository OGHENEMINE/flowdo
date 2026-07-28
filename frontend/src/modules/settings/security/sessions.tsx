import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Monitor, MapPin, Clock, ChromeIcon } from "lucide-react";
const Sessions = () => {
  const activeSessions = [
    {
      device: "Chrome on Windows",
      location: "Lagos, Nigeria",
      current: true,
      lastActive: "Active now",
      icon: ChromeIcon,
    },
    {
      device: "Safari on iPhone",
      location: "Abuja, Nigeria",
      current: false,
      lastActive: "2 hours ago",
      icon: Smartphone,
    },
    {
      device: "Firefox on Mac",
      location: "Port Harcourt, Nigeria",
      current: false,
      lastActive: "2 days ago",
      icon: Monitor,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {activeSessions.map((session, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded-lg border border-slate-200/70 bg-card p-4 transition-colors hover:bg-muted/50 dark:border-neutral-800"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-muted">
                <session.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{session.device}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {session.location}
                  </span>
                  {session.current ? (
                    <Badge className="-ml-3 text-green-700 dark:bg-green-700/15 bg-transparent text-xs h-5 flex items-center gap-1.5">
                      <span className="inline-block size-1 rounded-full bg-green-700" />{" "}
                      Current
                    </Badge>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {session.lastActive}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {!session.current && (
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 bg-red-500/20 hover:text-red-500 hover:bg-red-600 dark:hover:bg-red-700! hover:text-white cursor-pointer text-xs!"
              >
                Log out
              </Button>
            )}
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            // size="sm"
            className="text-red-500 bg-red-500/20 hover:text-red-500 hover:bg-red-600 dark:hover:bg-red-700! hover:text-white cursor-pointer text-sm"
          >
            Log out of all sessions
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sessions;

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Smartphone, Monitor, MapPin, Clock, ChromeIcon } from 'lucide-react';

const Sessions = () => {
  const activeSessions = [
    {
      device: 'Chrome on Windows',
      location: 'Lagos, Nigeria',
      current: true,
      lastActive: 'Active now',
      icon: ChromeIcon,
    },
    {
      device: 'Safari on iPhone',
      location: 'Abuja, Nigeria',
      current: false,
      lastActive: '2 hours ago',
      icon: Smartphone,
    },
    {
      device: 'Firefox on Mac',
      location: 'Port Harcourt, Nigeria',
      current: false,
      lastActive: '2 days ago',
      icon: Monitor,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {activeSessions.map((session, index) => (
          <div
            key={index}
            className="bg-card hover:bg-muted/50 flex items-center justify-between rounded-lg border border-slate-200/70 p-4 transition-colors dark:border-neutral-800"
          >
            <div className="flex items-start gap-3">
              <div className="bg-muted rounded-md p-2">
                <session.icon className="text-muted-foreground h-4 w-4" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{session.device}</p>
                <div className="text-muted-foreground flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {session.location}
                  </span>
                  {session.current ? (
                    <Badge className="-ml-3 flex h-5 items-center gap-1.5 bg-transparent text-xs text-green-700 dark:bg-green-700/15">
                      <span className="inline-block size-1 rounded-full bg-green-700" />{' '}
                      Current
                    </Badge>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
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
                className="cursor-pointer bg-red-500/20 text-xs! text-red-500 hover:bg-red-600 hover:text-red-500 hover:text-white dark:hover:bg-red-700!"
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
            className="cursor-pointer bg-red-500/20 text-sm text-red-500 hover:bg-red-600 hover:text-red-500 hover:text-white dark:hover:bg-red-700!"
          >
            Log out of all sessions
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sessions;

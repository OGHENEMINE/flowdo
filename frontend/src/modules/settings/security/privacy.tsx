import { Switch } from '@/components/ui/switch';
import { useState } from 'react';

const Privacy = () => {
  const [privacySettings, setPrivacySettings] = useState({
    showOnlineStatus: true,
    activityVisibility: true,
    allowMentions: true,
  });

  return (
    <div className="space-y-4">
      <div className="bg-card flex items-center justify-between rounded-lg border border-slate-200/70 p-4 dark:border-neutral-800">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Show online status</p>
          <p className="text-muted-foreground text-xs">
            Let others see when you're online
          </p>
        </div>
        <Switch
          checked={privacySettings.showOnlineStatus}
          onCheckedChange={(checked) =>
            setPrivacySettings((prev) => ({
              ...prev,
              showOnlineStatus: checked,
            }))
          }
        />
      </div>

      <div className="bg-card flex items-center justify-between rounded-lg border border-slate-200/70 p-4 dark:border-neutral-800">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">
            Activity visibility to teammates
          </p>
          <p className="text-muted-foreground text-xs">
            Allow team members to see your recent activity
          </p>
        </div>
        <Switch
          checked={privacySettings.activityVisibility}
          onCheckedChange={(checked) =>
            setPrivacySettings((prev) => ({
              ...prev,
              activityVisibility: checked,
            }))
          }
        />
      </div>

      <div className="bg-card flex items-center justify-between rounded-lg border border-slate-200/70 p-4 dark:border-neutral-800">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Allow mentions & notifications</p>
          <p className="text-muted-foreground text-xs">
            Receive notifications when someone mentions you
          </p>
        </div>
        <Switch
          checked={privacySettings.allowMentions}
          onCheckedChange={(checked) =>
            setPrivacySettings((prev) => ({
              ...prev,
              allowMentions: checked,
            }))
          }
        />
      </div>
    </div>
  );
};

export default Privacy;

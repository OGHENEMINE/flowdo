import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";
const Twofa = () => {
  return (
    <div className="space-y-4">
      <Badge variant="outline" className="text-xs">
        Coming Soon
      </Badge>

      <div className="rounded-lg border border-slate-200/70 bg-card p-4 dark:border-neutral-800">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-md bg-background">
            <Shield className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-sm font-medium">
              Add an extra layer of security
            </p>
            <p className="text-xs text-muted-foreground">
              Two-factor authentication helps protect your account by requiring
              a second verification step when logging in.
            </p>
            <Button disabled variant="secondary" size="sm" className="mt-2">
              Enable 2FA (Coming Soon)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Twofa;

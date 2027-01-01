import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield } from 'lucide-react';

const Twofa = () => {
  return (
    <div className="space-y-4">
      <Badge variant="outline" className="text-xs">
        Coming Soon
      </Badge>

      <div className="bg-card rounded-lg border border-slate-200/70 p-4 dark:border-neutral-800">
        <div className="flex items-start gap-3">
          <div className="bg-background rounded-md p-2">
            <Shield className="text-muted-foreground h-5 w-5" />
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-sm font-medium">
              Add an extra layer of security
            </p>
            <p className="text-muted-foreground text-xs">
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

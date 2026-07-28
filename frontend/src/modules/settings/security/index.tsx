import { ReusableTabs } from "@/components/reusable-tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Key, Laptop, Lock, Eye } from "lucide-react";
import Password from "./password";
import Sessions from "./sessions";
import Twofa from "./Two-fa";
import Privacy from "./privacy";

const SECURITY_TABS = [
  {
    value: "password",
    label: (
      <>
        <Key className="h-4 w-4" />
        Password
      </>
    ),
    content: <Password />,
    contentProps: { className: "pt-4" },
  },
  {
    value: "sessions",
    label: (
      <>
        <Laptop className="h-4 w-4" />
        Sessions
      </>
    ),
    content: <Sessions />,
    contentProps: { className: "pt-4" },
  },
  {
    value: "2fa",
    label: (
      <>
        <Lock className="h-4 w-4" />
        2FA
      </>
    ),
    content: <Twofa />,
    contentProps: { className: "pt-4" },
  },
  {
    value: "privacy",
    label: (
      <>
        <Eye className="h-4 w-4" />
        Privacy
      </>
    ),
    content: <Privacy />,
    contentProps: { className: "pt-4" },
  },
] as const;

const Security = () => {
  return (
    <Card className="bg-card border-slate-200/70 dark:border-neutral-800 shadow-none">
      <CardHeader>
        <CardTitle>Security & Privacy</CardTitle>
        <CardDescription>
          Manage your account security and privacy preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReusableTabs
          tabs={SECURITY_TABS}
          defaultValue="password"
          paramName="securityTab"
          tabsListVariant="underline"
        />
      </CardContent>
    </Card>
  );
};

export default Security;

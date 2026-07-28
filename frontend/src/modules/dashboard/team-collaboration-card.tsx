import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import { Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ReusableBadge } from "@/components/reusable-badge";

type MemberStatus = "active" | "completed" | "on_hold";

const teamMembers: {
  name: string;
  email: string;
  task: string;
  status: MemberStatus;
  avatar: string;
}[] = [
  {
    name: "Alex Carter",
    email: "alex.carter@flowdo.app",
    task: "Design dashboard overview widgets",
    status: "active",
    avatar: "https://avatar.vercel.sh/alex-carter",
  },
  {
    name: "Maya Singh",
    email: "maya.singh@flowdo.app",
    task: "Implement project progress API",
    status: "completed",
    avatar: "https://avatar.vercel.sh/maya-singh",
  },
  {
    name: "Diego Martinez",
    email: "diego.martinez@flowdo.app",
    task: "Set up team notifications",
    status: "on_hold",
    avatar: "https://avatar.vercel.sh/diego-martinez",
  },
];

// ReusableBadge's default text (`text-<c>-500/80`) fails WCAG AA on a light
// card (measured 1.7–2.9:1). Override just the label color to an accessible
// shade per theme; the colored dot from ReusableBadge stays as the cue.
// const statusBadgeClass: Record<MemberStatus, string> = {
//   active: "text-blue-700 dark:text-blue-400",
//   completed: "text-green-700 dark:text-green-400",
//   on_hold: "text-yellow-700 dark:text-yellow-400",
// };

const TeamCollaborationCard = () => {
  return (
    <Card className="gap-3 w-full flex-1 shadow-none border-slate-200/70 dark:border-neutral-800">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Team Collaboration
        </CardTitle>
        <CardAction>
          <Button size="sm" className="gap-1 text-white rounded-lg">
            <Plus className="size-3.5" />
            <span className="text-xs">Add member</span>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {teamMembers.map((member) => (
          <div
            key={member.email}
            className="flex items-end justify-between rounded-lg py-2"
          >
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback>
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium leading-tight text-foreground">
                  {member.name}
                </p>
                <p className="text-xs text-muted-foreground">{member.task}</p>
              </div>
            </div>
            <ReusableBadge
              status={member.status}
              badgeClassName="rounded-md py-1" 
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default TeamCollaborationCard;

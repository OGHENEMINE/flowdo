import { ReusableBadge } from '@/components/reusable-badge';
import { ReusableCard } from '@/components/reusable-card';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { Plus } from 'lucide-react';

type MemberStatus = 'active' | 'completed' | 'on_hold';

const teamMembers: {
  name: string;
  email: string;
  task: string;
  status: MemberStatus;
  avatar: string;
}[] = [
  {
    name: 'Alex Carter',
    email: 'alex.carter@flowdo.app',
    task: 'Design dashboard overview widgets',
    status: 'active',
    avatar: 'https://avatar.vercel.sh/alex-carter',
  },
  {
    name: 'Maya Singh',
    email: 'maya.singh@flowdo.app',
    task: 'Implement project progress API',
    status: 'completed',
    avatar: 'https://avatar.vercel.sh/maya-singh',
  },
  {
    name: 'Diego Martinez',
    email: 'diego.martinez@flowdo.app',
    task: 'Set up team notifications',
    status: 'on_hold',
    avatar: 'https://avatar.vercel.sh/diego-martinez',
  },
  {
    name: 'Diego Martinez',
    email: 'diego.martinez@flowdo.app',
    task: 'Set up team notifications',
    status: 'on_hold',
    avatar: 'https://avatar.vercel.sh/diego-martinez',
  },
  // {
  //   name: "Diego Martinez",
  //   email: "diego.martinez@flowdo.app",
  //   task: "Set up team notifications",
  //   status: "on_hold",
  //   avatar: "https://avatar.vercel.sh/diego-martinez",
  // },
];

const TeamCollaborationCard = () => {
  return (
    <ReusableCard
      title="Team Collaboration"
      className="w-full flex-1"
      contentClassName="space-y-4"
      action={
        <Button variant="outline" size="sm" className="gap-1 text-xs">
          <Plus className="size-3.5" />
          New member
        </Button>
      }
    >
      {teamMembers.map((member) => (
        <div
          key={member.email}
          className="flex items-end justify-between rounded-lg"
        >
          <div className="flex items-center gap-2">
            <UserAvatar name={member.name} src={member.avatar} />
            <div>
              <p className="text-foreground text-sm leading-tight font-medium">
                {member.name}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {member.task}
              </p>
            </div>
          </div>
          <ReusableBadge
            status={member.status}
            badgeClassName="rounded-md py-1"
          />
        </div>
      ))}
    </ReusableCard>
  );
};

export default TeamCollaborationCard;

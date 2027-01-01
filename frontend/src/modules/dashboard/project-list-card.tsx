import { ReusableCard } from '@/components/reusable-card';
import { buttonVariants } from '@/components/ui/button-variants';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { Link } from 'react-router';

const projectList = [
  'Develop API endpoints',
  'Onboarding flow',
  'Build dashboard',
  'Optimize page load',
  'Cross-browser testing',
];

const ProjectListCard = () => {
  return (
    <ReusableCard
      title="Projects"
      contentClassName="text-left"
      action={
        <Link
          to="/projects"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'sm' }),
            'gap-1 text-xs'
          )}
        >
          <Plus className="size-3.5" /> New project
        </Link>
      }
    >
      {projectList.map((name) => (
        <div
          key={name}
          className="hover:bg-muted/50 -mx-2 cursor-pointer rounded-md p-2 transition-colors"
        >
          <p className="text-foreground text-sm font-medium">{name}</p>
          <p className="text-muted-foreground mt-1 text-xs tabular-nums">
            Due: 28 Dec
          </p>
        </div>
      ))}
    </ReusableCard>
  );
};

export default ProjectListCard;

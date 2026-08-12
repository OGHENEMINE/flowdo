import { ReusableCard } from "@/components/reusable-card";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Link } from "react-router";

const projectList = [
  "Develop API endpoints",
  "Onboarding flow",
  "Build dashboard",
  "Optimize page load",
  "Cross-browser testing",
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
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1 text-xs",
          )}
        >
          <Plus className="size-3.5" /> Add project
        </Link>
      }
    >
      {projectList.map((name) => (
        <div
          key={name}
          className="cursor-pointer -mx-2 rounded-md p-2 transition-colors hover:bg-muted/50"
        >
          <p className="text-sm font-medium text-foreground">{name}</p>
          <p className="text-xs mt-1 text-muted-foreground tabular-nums">
            Due: 28 Dec
          </p>
        </div>
      ))}
    </ReusableCard>
  );
};

export default ProjectListCard;

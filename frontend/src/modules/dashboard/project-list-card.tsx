import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const projectList = [
  "Develop API endpoints",
  "Onboarding flow",
  "Build dashboard",
  "Optimize page load",
  "Cross-browser testing",
];

const ProjectListCard = () => {
  return (
    <Card className="shadow-none border-slate-200/70 gap-3 dark:border-neutral-800">
      <CardHeader>
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Projects
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-0.5 text-left">
        {projectList.map((name) => (
          <div
            key={name}
            className="-mx-2 rounded-md px-2 py-1.5 transition-colors hover:bg-muted/50"
          >
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              Due: 28 Dec
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default ProjectListCard;
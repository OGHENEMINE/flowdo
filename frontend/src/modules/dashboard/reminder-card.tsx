import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { VideoIcon } from "lucide-react";

type RemindersCardProps = {
  dateLabel: string;
  startTime: string;
  endTime: string;
  showTeamCollaboration: boolean;
};

const RemindersCard = ({
  dateLabel,
  startTime,
  endTime,
  showTeamCollaboration,
}: RemindersCardProps) => {
  return (
    <Card className="w-full h-full shadow-none border-slate-200/70 gap-3 dark:border-neutral-800">
      <CardHeader>
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Reminders
        </CardTitle>
      </CardHeader>
      <CardContent
        className={cn(
          "flex flex-col",
          // When team collaboration is hidden the card stretches tall: fill it
          // and push the details + button group to the bottom (kept close
          // together via mb-5) instead of spreading them to the extremes.
          showTeamCollaboration
            ? "justify-between"
            : "flex-1 min-h-0 justify-end",
        )}
      >
        <div className={cn("space-y-1", !showTeamCollaboration && "mb-5")}>
          <p className="text-sm font-semibold text-foreground">
            Meeting with Arc Company
          </p>
          <div className="text-xs text-muted-foreground">
            <p>{dateLabel}</p>
            <p className="tabular-nums">{startTime} – {endTime}</p>
          </div>
        </div>
        <Button
          className={cn(
            "w-full text-white rounded-lg flex items-center gap-2",
            showTeamCollaboration && "mt-3",
          )}
        >
          <VideoIcon className="size-5" />
          Start meeting
        </Button>
      </CardContent>
    </Card>
  );
};
export default RemindersCard;

import { ReusableCard } from "@/components/reusable-card";
import { Button } from "@/components/ui/button";
import { VideoIcon } from "lucide-react";

type RemindersCardProps = {
  dateLabel: string;
  startTime: string;
  endTime: string;
};

const RemindersCard = ({
  dateLabel,
  startTime,
  endTime,
}: RemindersCardProps) => {
  return (
    <ReusableCard
      title="Reminders"
      className="w-full"
      contentClassName="flex flex-col justify-end h-full"
    >
      <div>
        <p className="text-2xl font-semibold text-foreground">
          <span> Meeting for Flowdo</span> <br /> <span>Project</span>
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
          <p>{dateLabel}</p>
          <span aria-hidden="true">•</span>
          <p className="tabular-nums">
            {startTime} – {endTime}
          </p>
        </div>
      </div>
      <Button size="lg" className="w-full text-white rounded-lg flex items-center gap-2 mt-5">
        <VideoIcon className="size-5" />
        Start meeting
      </Button>
    </ReusableCard>
  );
};
export default RemindersCard;

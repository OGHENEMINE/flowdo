import { ReusableCard } from '@/components/reusable-card';
import { Button } from '@/components/ui/button';
import { VideoIcon } from 'lucide-react';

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
        <p className="text-foreground text-2xl font-semibold">
          <span> Meeting for Flowdo</span> <br /> <span>Project</span>
        </p>
        <div className="text-muted-foreground mt-2 flex items-center gap-2 text-xs">
          <p>{dateLabel}</p>
          <span aria-hidden="true">•</span>
          <p className="tabular-nums">
            {startTime} – {endTime}
          </p>
        </div>
      </div>
      <Button
        size="lg"
        className="mt-5 flex w-full items-center gap-2 rounded-lg text-white"
      >
        <VideoIcon className="size-5" />
        Start meeting
      </Button>
    </ReusableCard>
  );
};
export default RemindersCard;

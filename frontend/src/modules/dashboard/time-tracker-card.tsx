import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlarmClock, Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";

const formatTime = (time: number) => {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = time % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

const TimeTrackerCard = () => {
  const [clockType, setClockType] = useState<"countdown" | "tracker">(
    "tracker"
  );
  const [timerState, setTimerState] = useState<"pause" | "play" | "reset">(
    "reset"
  );

  const [countdownStep, setCountdownStep] = useState(1);
  const [countdownError, setCountdownError] = useState<string | null>(null);
  const [countdownTimerState, setCountdownTimerState] = useState<
    "pause" | "play" | "reset"
  >("reset");

  const [time, setTime] = useState(0);
  const [countdownTime, setCountdownTime] = useState(0);
  const [countdownHours, setCountdownHours] = useState(0);
  const [countdownMinutes, setCountdownMinutes] = useState(0);
  const [countdownSeconds, setCountdownSeconds] = useState(0);

  const getTotalSeconds = (h: number, m: number, s: number) =>
    h * 3600 + m * 60 + s;

  useEffect(() => {
    let interval: number | undefined;

    const isTrackerRunning = clockType === "tracker" && timerState === "play";
    const isCountdownRunning =
      clockType === "countdown" && countdownTimerState === "play";

    if (isTrackerRunning || isCountdownRunning) {
      interval = window.setInterval(() => {
        if (clockType === "tracker") {
          // Tracker counts UP
          setTime((prev) => prev + 1);
        } else if (clockType === "countdown") {
          // Countdown counts DOWN
          setCountdownTime((prev) => {
            if (prev <= 0) {
              setCountdownTimerState("reset");
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }

    return () => {
      if (interval !== undefined) {
        window.clearInterval(interval);
      }
    };
  }, [timerState, countdownTimerState, clockType]);

  return (
    <>
      {clockType === "tracker" && (
        <Card className="bg-primary h-full text-white shadow-none border-slate-200/70 gap-3 dark:border-neutral-800">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Time Tracker
            </CardTitle>
            <Button
              title="Switch to Countdown Timer"
              size="icon"
              variant="ghost"
              onClick={() => {
                setClockType("countdown");
                setCountdownStep(1);
                setCountdownTimerState("reset");
                setCountdownTime(0);
                setCountdownError(null);
                setCountdownHours(0);
                setCountdownMinutes(0);
                setCountdownSeconds(0);
              }}
              className="bg-transparent hover:bg-primary/90 cursor-pointer h-8 w-8 hover:text-white text-white"
            >
              <Timer className="size-5" />
            </Button>
          </CardHeader>
          {/* flex-1 + centred: the card fills its grid cell, so without this
              the clock hugs the header and leaves the space below it dead. */}
          <CardContent className="flex flex-1 min-h-0 flex-col items-center justify-center gap-3">
            <p className="text-3xl tracking-wider">{formatTime(time)}</p>
            <div className="flex items-center gap-2">
              <Button
                title={timerState === "play" ? "Pause" : "Play"}
                onClick={() =>
                  setTimerState((prev) =>
                    prev === "pause" || prev === "reset" ? "play" : "pause"
                  )
                }
                size="icon"
                className="rounded-full bg-white group cursor-pointer hover:bg-white"
              >
                {timerState === "play" ? (
                  <Pause className="pointer-events-none size-5 stroke-0 group-hover:fill-primary/80 fill-primary" />
                ) : (
                  <Play className="pointer-events-none size-5 stroke-0 group-hover:fill-primary/80 fill-primary" />
                )}
              </Button>
              <Button
                title="Reset"
                size="icon"
                variant="outline"
                onClick={() => {
                  setTimerState("reset");
                  setTime(0);
                }}
                 className="rounded-full bg-red-600 dark:bg-red-600 hover:bg-red-700 dark:hover:bg-red-700 group border-none cursor-pointer"
              >
                <RotateCcw className="pointer-events-none size-5 text-white" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      {clockType === "countdown" && (
        <Card className="bg-primary h-full text-white shadow-none border-slate-200/70 gap-3 dark:border-neutral-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Stopwatch
            </CardTitle>
            <Button
              title="Switch to Time Tracker"
              size="icon"
              variant="ghost"
              onClick={() => {
                setClockType("tracker");
                setTimerState("reset");
                setTime(0);
                setCountdownError(null);
              }}
              className="bg-transparent hover:bg-primary cursor-pointer h-8 w-8 hover:text-white text-white"
            >
              <AlarmClock className="size-5" />
            </Button>
          </CardHeader>
          <CardContent className="relative flex flex-1 min-h-0 flex-col items-center justify-center gap-3">
            {countdownStep === 1 && (
              <div>
                <Label className="sr-only">Set Timer</Label>
                <div className="flex items-center gap-2">
                  <div className="relative rounded-md bg-white">
                    <Input
                      type="text"
                      value={String(countdownHours).padStart(2, "0")}
                      onChange={(event) => {
                        const numeric = event.target.value.replace(/\D/g, "");
                        const value = Number(numeric);
                        if (value > 23) {
                          setCountdownHours(23);
                        } else {
                          setCountdownHours(Number.isNaN(value) ? 0 : value);
                        }
                      }}
                      className="w-[68px] pr-4 border-none  text-primary"
                      placeholder="00"
                    />
                    <span className="font-semibold pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-sm text-primary/70">
                      Hrs
                    </span>
                  </div>
                  <span className="text-2xl">:</span>
                  <div className="relative bg-white rounded-md">
                    <Input
                      type="text"
                      value={String(countdownMinutes).padStart(2, "0")}
                      onChange={(event) => {
                        const numeric = event.target.value.replace(/\D/g, "");
                        const value = Number(numeric);
                        if (value > 59) {
                          setCountdownMinutes(59);
                        } else {
                          setCountdownMinutes(Number.isNaN(value) ? 0 : value);
                        }
                      }}
                      className="w-[68px] pr-10 text-center border-none  text-primary"
                      placeholder="00"
                    />
                    <span className="font-semibold pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-sm text-primary/70">
                      Min
                    </span>
                  </div>
                  <span className="text-2xl">:</span>
                  <div className="relative bg-white rounded-md">
                    <Input
                      type="text"
                      value={String(countdownSeconds).padStart(2, "0")}
                      onChange={(event) => {
                        const numeric = event.target.value.replace(/\D/g, "");
                        const value = Number(numeric);
                        if (value > 59) {
                          setCountdownSeconds(59);
                        } else {
                          setCountdownSeconds(Number.isNaN(value) ? 0 : value);
                        }
                      }}
                      className="w-[68px] pr-10 border-none text-center bg-white text-primary"
                      placeholder="00"
                    />
                    <span className="font-semibold pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-sm text-primary/70">
                      Sec
                    </span>
                  </div>
                </div>
              </div>
            )}
            {countdownStep === 2 && (
              <p className="text-3xl tracking-wider">
                {formatTime(countdownTime)}
              </p>
            )}

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <Button
                  title={countdownTimerState === "play" ? "Pause" : "Play"}
                  onClick={() => {
                    const totalSeconds = getTotalSeconds(
                      countdownHours,
                      countdownMinutes,
                      countdownSeconds
                    );

                    if (countdownStep === 1) {
                      if (totalSeconds <= 0) {
                        setCountdownError(
                          "Set at least 1 second before starting the timer."
                        );
                        return;
                      }
                      setCountdownError(null);
                      setCountdownTime(totalSeconds);
                      setCountdownTimerState("play");
                      setCountdownStep(2);
                      return;
                    }

                    setCountdownError(null);
                    setCountdownTimerState((prev) =>
                      prev === "pause" || prev === "reset" ? "play" : "pause"
                    );
                  }}
                  size="icon"
                  className="rounded-full bg-white group cursor-pointer hover:bg-white"
                >
                  {countdownTimerState === "play" ? (
                    <Pause className="pointer-events-none size-5 stroke-0 group-hover:fill-primary/70 fill-primary" />
                  ) : (
                    <Play className="pointer-events-none size-5 stroke-0 group-hover:fill-primary/70 fill-primary" />
                  )}
                </Button>
                {countdownStep === 2 && (
                  <Button
                    title="Reset"
                    size="icon"
                    variant="outline"
                    onClick={() => {
                      setCountdownTimerState("reset");
                      setCountdownStep(1);
                      setCountdownTime(0);
                      setCountdownHours(0);
                      setCountdownMinutes(0);
                      setCountdownSeconds(0);
                      setCountdownError(null);
                    }}
                    className="rounded-full bg-red-600 dark:bg-red-600 hover:bg-red-700 dark:hover:bg-red-700 group border-none cursor-pointer"
                  >
                   <RotateCcw className="pointer-events-none size-5 text-white" />
                  </Button>
                )}
              </div>
            </div>
            {countdownError && (
              <div className="absolute top-3">
                <div className="bg-white text-primary text-xs rounded-md px-3 py-2 shadow">
                  {countdownError}
                </div>
                <button
                  onClick={() => setCountdownError(null)}
                  className="cursor-pointer absolute -top-2 -right-2 bg-destructive shadow text-white rounded-full p-1 border-primary"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default TimeTrackerCard;

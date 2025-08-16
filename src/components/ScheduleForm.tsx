import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { WORK_STYLES, type WorkStyle } from '@/types/schedule';

interface ScheduleFormProps {
  startTime: string;
  endTime: string;
  timezone: string;
  workStyle: WorkStyle;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  onTimezoneChange: (timezone: string) => void;
  onWorkStyleChange: (style: WorkStyle) => void;
}

const COMMON_TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'GMT/BST' },
  { value: 'Europe/Berlin', label: 'Central European Time' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time' },
  { value: 'Asia/Shanghai', label: 'China Standard Time' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time' },
  { value: 'UTC', label: 'UTC' },
];

export const ScheduleForm: React.FC<ScheduleFormProps> = ({
  startTime,
  endTime,
  timezone,
  workStyle,
  onStartTimeChange,
  onEndTimeChange,
  onTimezoneChange,
  onWorkStyleChange,
}) => {
  // Auto-detect timezone on mount
  React.useEffect(() => {
    if (!timezone) {
      const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      onTimezoneChange(detectedTimezone);
    }
  }, [timezone, onTimezoneChange]);

  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <Card className="shadow-md border-border/50 bg-gradient-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Schedule Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Time Range */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-card-foreground">Start Time</Label>
              <div className="relative">
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => onStartTimeChange(e.target.value)}
                  className="border-border/60 focus:border-primary/50"
                />
                {startTime && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {formatTime(startTime)}
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium text-card-foreground">End Time</Label>
              <div className="relative">
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => onEndTimeChange(e.target.value)}
                  className="border-border/60 focus:border-primary/50"
                />
                {endTime && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {formatTime(endTime)}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Duration Display */}
          {startTime && endTime && (
            <div className="p-3 bg-accent/30 rounded-lg border border-accent/50">
              <div className="text-sm text-accent-foreground">
                Total Duration: {(() => {
                  const start = new Date(`2000-01-01T${startTime}`);
                  const end = new Date(`2000-01-01T${endTime}`);
                  const diff = end.getTime() - start.getTime();
                  const hours = Math.floor(diff / (1000 * 60 * 60));
                  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                  return `${hours}h ${minutes}m`;
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Timezone */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-card-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Timezone
          </Label>
          <Select value={timezone} onValueChange={onTimezoneChange}>
            <SelectTrigger className="border-border/60 focus:border-primary/50">
              <SelectValue placeholder="Select timezone..." />
            </SelectTrigger>
            <SelectContent>
              {COMMON_TIMEZONES.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {tz.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Work Style */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-card-foreground">Work Style</Label>
          <div className="grid gap-3">
            {WORK_STYLES.map((style) => (
              <button
                key={style.label}
                onClick={() => onWorkStyleChange(style)}
                className={`p-4 rounded-lg border transition-smooth text-left ${
                  workStyle.label === style.label
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border/50 hover:border-primary/30 hover:bg-accent/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-card-foreground">{style.label}</div>
                    <div className="text-sm text-muted-foreground">
                      {style.focusMinutes}min focus • {style.breakLength}min breaks
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 transition-smooth ${
                    workStyle.label === style.label
                      ? 'border-primary bg-primary'
                      : 'border-border'
                  }`} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
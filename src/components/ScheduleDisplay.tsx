import React from 'react';
import { Calendar, Clock, Coffee, Brain, AlertCircle, Copy, Download, Printer } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import type { ScheduleSlot, ScheduleResponse } from '@/types/schedule';

interface ScheduleDisplayProps {
  schedule: ScheduleResponse | null;
  isLoading: boolean;
  error: string | null;
}

const getSlotIcon = (type: ScheduleSlot['type']) => {
  switch (type) {
    case 'work':
      return <Brain className="h-4 w-4" />;
    case 'break':
      return <Coffee className="h-4 w-4" />;
    case 'meal':
      return <Calendar className="h-4 w-4" />;
    case 'buffer':
      return <Clock className="h-4 w-4" />;
    case 'wrap':
      return <AlertCircle className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
};

const getSlotStyle = (type: ScheduleSlot['type']) => {
  switch (type) {
    case 'work':
      return 'border-l-primary bg-primary/5 border-l-4';
    case 'break':
      return 'border-l-success bg-success/5 border-l-4';
    case 'meal':
      return 'border-l-warning bg-warning/5 border-l-4';
    case 'buffer':
      return 'border-l-muted-foreground bg-muted/20 border-l-4';
    case 'wrap':
      return 'border-l-accent bg-accent/20 border-l-4';
    default:
      return 'border-l-muted border-l-4';
  }
};

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
};

const getDuration = (start: string, end: string) => {
  const startTime = new Date(start);
  const endTime = new Date(end);
  const diff = endTime.getTime() - startTime.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  
  if (minutes < 60) {
    return `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

export const ScheduleDisplay: React.FC<ScheduleDisplayProps> = ({
  schedule,
  isLoading,
  error
}) => {
  const { toast } = useToast();

  const copyToClipboard = async () => {
    if (!schedule) return;
    
    const text = schedule.slots
      .map(slot => `${formatTime(slot.startISO)} - ${formatTime(slot.endISO)}: ${slot.title}`)
      .join('\n');
    
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "Your schedule has been copied to the clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const downloadICS = () => {
    if (!schedule) return;
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AI Daily Planner//EN',
      ...schedule.slots.map(slot => [
        'BEGIN:VEVENT',
        `DTSTART:${new Date(slot.startISO).toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `DTEND:${new Date(slot.endISO).toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `SUMMARY:${slot.title}`,
        slot.notes ? `DESCRIPTION:${slot.notes}` : '',
        `UID:${slot.startISO}-${Math.random().toString(36).substr(2, 9)}`,
        'END:VEVENT'
      ].filter(Boolean)).flat(),
      'END:VCALENDAR'
    ].join('\n');
    
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'daily-schedule.ics';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download complete",
      description: "Your schedule has been downloaded as an ICS file.",
    });
  };

  const printSchedule = () => {
    window.print();
    
    toast({
      title: "Print ready",
      description: "Your schedule is ready to print or save as PDF.",
    });
  };

  if (isLoading) {
    return (
      <Card className="shadow-md border-border/50 bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary animate-pulse" />
            Generating Your Schedule...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 border border-border/30 rounded-lg">
                <div className="space-y-2">
                  <div className="h-4 bg-muted animate-pulse rounded w-1/3"></div>
                  <div className="h-3 bg-muted/60 animate-pulse rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-md border-destructive/50 bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-destructive flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Error Generating Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!schedule) {
    return (
      <Card className="shadow-md border-border/50 bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Your AI Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Add your goals and generate a schedule to see your optimized daily plan here.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-md border-border/50 bg-gradient-card">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Your AI Schedule
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={copyToClipboard}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={downloadICS}>
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={printSchedule}>
              <Printer className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {schedule.summary && (
          <p className="text-sm text-muted-foreground mt-2">{schedule.summary}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {schedule.slots.map((slot, index) => (
            <div key={index} className={`p-4 rounded-lg transition-smooth ${getSlotStyle(slot.type)}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="text-primary mt-0.5">
                    {getSlotIcon(slot.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-card-foreground">{slot.title}</h4>
                      <Badge variant="secondary" className="text-xs">
                        {slot.type}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mb-1">
                      {formatTime(slot.startISO)} - {formatTime(slot.endISO)} • {getDuration(slot.startISO, slot.endISO)}
                    </div>
                    {slot.notes && (
                      <p className="text-sm text-muted-foreground">{slot.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
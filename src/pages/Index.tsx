import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Brain, Calendar, User, LogOut } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { GoalForm } from "@/components/GoalForm";
import { ScheduleForm } from "@/components/ScheduleForm";
import { ScheduleDisplay } from "@/components/ScheduleDisplay";
import heroBanner from "@/assets/hero-banner.jpg";
import type { Goal, ScheduleRequest, ScheduleResponse, WorkStyle } from '@/types/schedule';
import { WORK_STYLES } from '@/types/schedule';

const Index = () => {
  const { toast } = useToast();
  const { user, signOut, subscribed } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [timezone, setTimezone] = useState('');
  const [workStyle, setWorkStyle] = useState<WorkStyle>(WORK_STYLES[1]); // Deep Work as default
  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSchedule = async () => {
    if (goals.length === 0) {
      toast({
        title: "No goals added",
        description: "Please add at least one goal to generate a schedule.",
        variant: "destructive",
      });
      return;
    }

    if (!startTime || !endTime) {
      toast({
        title: "Missing time information",
        description: "Please set both start and end times.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create ISO strings for the current date with the selected times
      const today = new Date().toISOString().split('T')[0];
      const startTimeISO = `${today}T${startTime}:00`;
      const endTimeISO = `${today}T${endTime}:00`;

      const request: ScheduleRequest = {
        goals: goals.filter(goal => goal.title.trim() !== ''),
        startTimeISO,
        endTimeISO,
        focusBlockMinutes: workStyle.focusMinutes,
        breakEveryMinutes: workStyle.breakEvery,
        breakLengthMinutes: workStyle.breakLength,
        timezone: timezone || 'UTC',
      };

      // For now, create a mock response since we don't have the API set up yet
      // In a real implementation, this would call your edge function
      const mockResponse: ScheduleResponse = {
        slots: [
          {
            startISO: `${today}T09:00:00`,
            endISO: `${today}T09:45:00`,
            title: goals[0]?.title || "First Task",
            type: "work",
            notes: "Focus session",
            goalRef: goals[0]?.title
          },
          {
            startISO: `${today}T09:45:00`,
            endISO: `${today}T09:55:00`,
            title: "Short Break",
            type: "break",
            notes: "Stretch and hydrate"
          },
          {
            startISO: `${today}T09:55:00`,
            endISO: `${today}T10:40:00`,
            title: goals[1]?.title || "Second Task",
            type: "work",
            notes: "Deep work session",
            goalRef: goals[1]?.title
          }
        ],
        summary: `Generated schedule with ${goals.length} goals using ${workStyle.label} productivity method.`
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSchedule(mockResponse);
      
      toast({
        title: "Schedule generated!",
        description: "Your AI-optimized schedule is ready.",
      });
    } catch (err) {
      setError('Failed to generate schedule. Please try again.');
      toast({
        title: "Generation failed",
        description: "There was an error generating your schedule.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-secondary">
      {/* Hero Section */}
      <div className="relative">
        <div 
          className="h-64 bg-gradient-primary bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroBanner})` }}
        >
          <div className="absolute inset-0 bg-gradient-primary/90" />
          <div className="relative z-10 container mx-auto px-4 h-full flex items-center justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
                PlanGenie
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/90 mb-6">
                Transform your goals into an optimized schedule with the power of artificial intelligence
              </p>
              <div className="flex items-center gap-6 text-primary-foreground/80">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  <span className="text-sm">AI-Powered</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span className="text-sm">Smart Scheduling</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  <span className="text-sm">Productivity Focused</span>
                </div>
              </div>
            </div>
            
            {/* User Menu */}
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <div className="hidden md:flex flex-col items-end text-primary-foreground/90">
                    <span className="text-sm font-medium">{user.email}</span>
                    {subscribed && (
                      <span className="text-xs bg-primary-foreground/20 px-2 py-1 rounded">Pro</span>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={signOut}
                    className="text-primary-foreground hover:bg-primary-foreground/10"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button 
                  asChild 
                  variant="ghost" 
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Link to="/auth">
                    <User className="h-4 w-4 mr-2" />
                    Sign In
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Input Forms */}
          <div className="space-y-6">
            <GoalForm goals={goals} onGoalsChange={setGoals} />
            <ScheduleForm
              startTime={startTime}
              endTime={endTime}
              timezone={timezone}
              workStyle={workStyle}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
              onTimezoneChange={setTimezone}
              onWorkStyleChange={setWorkStyle}
            />
            
            {/* Generate Button */}
            <div className="sticky bottom-4 lg:relative lg:bottom-0">
              <Button
                onClick={generateSchedule}
                disabled={isLoading || goals.length === 0}
                variant="hero"
                size="xl"
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Sparkles className="h-5 w-5 mr-2 animate-spin" />
                    Generating Your Schedule...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Generate AI Schedule
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Panel - Schedule Display */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <ScheduleDisplay
              schedule={schedule}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;

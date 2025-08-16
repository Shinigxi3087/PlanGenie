import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, GripVertical, Lock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import type { Goal, Priority } from '@/types/schedule';

interface GoalFormProps {
  goals: Goal[];
  onGoalsChange: (goals: Goal[]) => void;
}

const priorityColors = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  med: "bg-warning/10 text-warning border-warning/20",
  low: "bg-muted text-muted-foreground border-border"
};

const priorityLabels = {
  high: "High Priority",
  med: "Medium Priority", 
  low: "Low Priority"
};

export const GoalForm: React.FC<GoalFormProps> = ({ goals, onGoalsChange }) => {
  const { toast } = useToast();
  const { user, subscribed } = useAuth();
  const navigate = useNavigate();

  const MAX_FREE_GOALS = 5;
  const canAddMoreGoals = subscribed || goals.length < MAX_FREE_GOALS;

  const addGoal = () => {
    // Check if user is adding more than 5 goals without subscription
    if (!user) {
      navigate('/auth');
      return;
    }
    
    if (!subscribed && goals.length >= MAX_FREE_GOALS) {
      toast({
        title: "Upgrade Required",
        description: `Free users can add up to ${MAX_FREE_GOALS} goals. Upgrade to Pro for unlimited goals.`,
        variant: "destructive",
      });
      navigate('/pricing');
      return;
    }

    const newGoal: Goal = {
      id: crypto.randomUUID(),
      title: '',
      notes: '',
      priority: 'med',
      estimatedMinutes: 60
    };
    onGoalsChange([...goals, newGoal]);
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    onGoalsChange(goals.map(goal => 
      goal.id === id ? { ...goal, ...updates } : goal
    ));
  };

  const removeGoal = (id: string) => {
    onGoalsChange(goals.filter(goal => goal.id !== id));
  };

  const moveGoal = (id: string, direction: 'up' | 'down') => {
    const index = goals.findIndex(goal => goal.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < goals.length - 1)
    ) {
      const newGoals = [...goals];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newGoals[index], newGoals[targetIndex]] = [newGoals[targetIndex], newGoals[index]];
      onGoalsChange(newGoals);
    }
  };

  return (
    <Card className="shadow-md border-border/50 bg-gradient-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-card-foreground">
          Your Goals & Tasks
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.map((goal, index) => (
          <div
            key={goal.id}
            className="group p-4 border border-border/50 rounded-lg bg-card hover:shadow-md transition-smooth"
          >
            <div className="flex items-start gap-3">
              <div className="flex flex-col gap-1 mt-2">
                <button
                  onClick={() => moveGoal(goal.id, 'up')}
                  disabled={index === 0}
                  className="p-1 hover:bg-muted rounded opacity-0 group-hover:opacity-100 transition-smooth disabled:opacity-30"
                >
                  <GripVertical className="h-3 w-3" />
                </button>
                <button
                  onClick={() => moveGoal(goal.id, 'down')}
                  disabled={index === goals.length - 1}
                  className="p-1 hover:bg-muted rounded opacity-0 group-hover:opacity-100 transition-smooth disabled:opacity-30"
                >
                  <GripVertical className="h-3 w-3" />
                </button>
              </div>
              
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Enter your goal or task..."
                    value={goal.title}
                    onChange={(e) => updateGoal(goal.id, { title: e.target.value })}
                    className="flex-1 border-border/60 focus:border-primary/50"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeGoal(goal.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Priority</Label>
                    <Select
                      value={goal.priority}
                      onValueChange={(value: Priority) => updateGoal(goal.id, { priority: value })}
                    >
                      <SelectTrigger className={`border-border/60 ${priorityColors[goal.priority]}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(priorityLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Estimated Time (minutes)</Label>
                    <Input
                      type="number"
                      min="15"
                      max="480"
                      step="15"
                      value={goal.estimatedMinutes || ''}
                      onChange={(e) => updateGoal(goal.id, { 
                        estimatedMinutes: e.target.value ? parseInt(e.target.value) : undefined 
                      })}
                      className="border-border/60 focus:border-primary/50"
                      placeholder="60"
                    />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Notes (optional)</Label>
                  <Textarea
                    placeholder="Add any additional details or context..."
                    value={goal.notes || ''}
                    onChange={(e) => updateGoal(goal.id, { notes: e.target.value })}
                    className="min-h-[60px] border-border/60 focus:border-primary/50 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
        
        <Button
          variant="outline"
          onClick={addGoal}
          disabled={!canAddMoreGoals && !user}
          className="w-full h-12 border-dashed border-border/60 hover:border-primary/50 hover:bg-accent/50"
        >
          {!canAddMoreGoals && !subscribed ? (
            <>
              <Lock className="h-4 w-4 mr-2" />
              Upgrade for More Goals
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Add Goal or Task
            </>
          )}
        </Button>
        
        {!subscribed && goals.length > 0 && (
          <div className="text-center text-sm text-muted-foreground">
            {goals.length}/{MAX_FREE_GOALS} goals used (Free Plan)
            {goals.length >= MAX_FREE_GOALS && (
              <div className="text-destructive mt-1">
                <Button variant="link" onClick={() => navigate('/pricing')} className="h-auto p-0 text-sm">
                  Upgrade to Pro for unlimited goals
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
import { useGetActivePlan, useGetTodayCheckin, useGetStatsSummary, useGeneratePlan, getGetActivePlanQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Flame, CheckCircle, Clock, Battery, Activity, ArrowRight, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activePlan, isLoading: isLoadingPlan } = useGetActivePlan({
    query: { retry: false }
  });
  
  const { data: todayCheckin, isLoading: isLoadingCheckin } = useGetTodayCheckin({
    query: { retry: false }
  });
  
  const { data: stats, isLoading: isLoadingStats } = useGetStatsSummary({
    query: { retry: false }
  });

  const { mutate: generatePlan, isPending: isGenerating } = useGeneratePlan();

  const handleGeneratePlan = () => {
    generatePlan({ data: {} }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetActivePlanQueryKey() });
        toast({ title: "Plan generated!", description: "Your new personalized plan is ready." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to generate plan. Please try again." });
      }
    });
  };

  if (isLoadingPlan || isLoadingCheckin || isLoadingStats) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3"></div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-32 bg-muted rounded-xl"></div>
          <div className="h-32 bg-muted rounded-xl"></div>
        </div>
        <div className="h-64 bg-muted rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Today</h1>
          <p className="text-muted-foreground mt-1">Let's make it count.</p>
        </div>
        {stats && stats.currentStreak > 0 && (
          <div className="flex items-center gap-2 bg-orange-500/10 text-orange-600 px-3 py-1.5 rounded-full font-bold">
            <Flame className="w-5 h-5 fill-current" />
            {stats.currentStreak} Day Streak
          </div>
        )}
      </header>

      {/* Stats Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Activity className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold">{stats.consistencyScore || 0}%</div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Consistency</div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold">{stats.workoutsCompleted || 0}</div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Workouts</div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-2">
                <Clock className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold">{stats.averageSleepHours?.toFixed(1) || "-"}h</div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Avg Sleep</div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2">
                <Battery className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold capitalize">{stats.averageMood || "-"}</div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Avg Mood</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Action Area */}
        <div className="md:col-span-2 space-y-6">
          {!activePlan ? (
            <Card className="bg-gradient-to-br from-card to-muted border-2 border-dashed shadow-sm">
              <CardContent className="p-8 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <Zap className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Ready to start?</h2>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Let AI build a personalized week of workouts and meals based on your profile and goals.
                </p>
                <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-lg font-bold rounded-xl" onClick={handleGeneratePlan} disabled={isGenerating}>
                  {isGenerating ? "Building Plan..." : "Generate AI Plan"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden border-primary/20 shadow-sm relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardDescription className="font-semibold text-primary mb-1 uppercase tracking-wider text-xs">Active Plan • Week {activePlan.weekNumber}</CardDescription>
                    <CardTitle className="text-2xl">{activePlan.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6 line-clamp-2">{activePlan.goal}</p>
                <Link href="/plan">
                  <Button variant="secondary" className="w-full justify-between group">
                    View Full Plan
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Daily Check-in */}
          <Card className={todayCheckin ? "bg-muted/30 border-dashed" : "bg-card shadow-sm border-primary/20"}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Daily Check-in
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayCheckin ? (
                <div className="flex items-center gap-3 text-muted-foreground bg-background p-4 rounded-xl border">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">You're all checked in for today.</p>
                    <p className="text-sm">Great job logging your progress.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-muted-foreground">Log your sleep, mood, and workout to keep your plan adapted to your reality.</p>
                  <Link href="/checkin" className="block">
                    <Button className="w-full">Complete Check-in</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <CardHeader>
              <CardTitle>Need advice?</CardTitle>
              <CardDescription className="text-primary-foreground/80">Chat with your AI coach</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">Ask about form, nutrition alternatives, or get a quick pep talk.</p>
              <Link href="/coach">
                <Button variant="secondary" className="w-full bg-white text-primary hover:bg-white/90">
                  Open Chat
                </Button>
              </Link>
            </CardContent>
          </Card>

          {stats && stats.consistencyScore !== undefined && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Consistency Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-bold">{stats.consistencyScore}%</span>
                </div>
                <Progress value={stats.consistencyScore} className="h-2" />
                <p className="text-xs text-muted-foreground mt-3">
                  Based on workout completion and check-ins over the last 30 days.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

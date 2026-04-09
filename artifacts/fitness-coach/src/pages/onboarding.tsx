import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetUserProfile } from "@workspace/api-client-react";
import { useEffect } from "react";
import { Dumbbell, Activity, Flame, ArrowRight } from "lucide-react";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { data: profile, isLoading } = useGetUserProfile({
    query: { retry: false },
  });

  useEffect(() => {
    if (!isLoading && profile) {
      setLocation("/dashboard");
    }
  }, [profile, isLoading, setLocation]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 text-primary">
          <Dumbbell className="h-10 w-10" />
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-foreground">
          Your personal coach for <span className="text-primary">real life.</span>
        </h1>
        
        <p className="text-lg text-muted-foreground mb-12">
          FitCoach AI builds workout and meal plans that actually adapt to your schedule, mood, and sleep.
        </p>

        <div className="space-y-4 w-full mb-12 text-left">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50">
            <Activity className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold">Hyper-Personalized</h3>
              <p className="text-sm text-muted-foreground mt-1">Plans tailored to your goals, time, and equipment.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50">
            <Flame className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold">Behavior-Based</h3>
              <p className="text-sm text-muted-foreground mt-1">Adapts when you miss a day or don't sleep well.</p>
            </div>
          </div>
        </div>

        <Link href="/setup" className="w-full block">
          <Button size="lg" className="w-full text-lg h-14 rounded-xl font-bold flex items-center gap-2 group">
            Get Started
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

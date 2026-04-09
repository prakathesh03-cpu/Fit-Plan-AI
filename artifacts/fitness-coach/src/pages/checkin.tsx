import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useCreateCheckin, 
  useGetTodayCheckin,
  useGetActivePlan,
  CreateCheckinBodyMood,
  getGetTodayCheckinQueryKey,
  getGetStatsSummaryQueryKey,
  getGetActivePlanQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Battery, BatteryMedium, BatteryFull } from "lucide-react";
import { Slider } from "@/components/ui/slider";

const checkinSchema = z.object({
  didWorkout: z.boolean(),
  sleepHours: z.coerce.number().min(0).max(24),
  mood: z.enum([
    CreateCheckinBodyMood.low,
    CreateCheckinBodyMood.medium,
    CreateCheckinBodyMood.high
  ]),
  timeAvailableMinutes: z.coerce.number().min(0).max(300),
  notes: z.string().optional(),
});

export default function Checkin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: todayCheckin, isLoading: isLoadingCheckin } = useGetTodayCheckin({
    query: { retry: false }
  });

  const { data: activePlan } = useGetActivePlan({
    query: { retry: false }
  });

  const { mutate: submitCheckin, isPending } = useCreateCheckin();

  const form = useForm<z.infer<typeof checkinSchema>>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      didWorkout: false,
      sleepHours: 7,
      mood: CreateCheckinBodyMood.medium,
      timeAvailableMinutes: 45,
      notes: "",
    }
  });

  const didWorkout = form.watch("didWorkout");

  function onSubmit(values: z.infer<typeof checkinSchema>) {
    submitCheckin({ 
      data: {
        ...values,
        planId: activePlan?.id
      }
    }, {
      onSuccess: () => {
        toast({ title: "Check-in logged", description: "Great job staying accountable!" });
        queryClient.invalidateQueries({ queryKey: getGetTodayCheckinQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetActivePlanQueryKey() }); // May have adapted
        setLocation("/dashboard");
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to submit check-in." });
      }
    });
  }

  if (isLoadingCheckin) {
    return <div className="p-6 max-w-xl mx-auto animate-pulse"><div className="h-64 bg-muted rounded-xl"></div></div>;
  }

  if (todayCheckin) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center py-20">
        <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold mb-2">You're checked in!</h2>
        <p className="text-muted-foreground mb-8">
          You've logged your data for today. The AI coach is tracking your consistency.
        </p>
        <Button onClick={() => setLocation("/dashboard")}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-xl mx-auto pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Daily Check-in</h1>
        <p className="text-muted-foreground mt-2">
          Be honest. Your plan adapts to reality, not perfection.
        </p>
      </div>

      <Card className="bg-card shadow-sm border">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <FormField control={form.control} name="didWorkout" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-xl border p-4 bg-muted/30">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Did you work out today?</FormLabel>
                    <FormDescription>
                      {didWorkout ? "Awesome job putting in the work." : "That's okay. Log how you're feeling."}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )} />

              <FormField control={form.control} name="sleepHours" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base flex justify-between">
                    Sleep (hours)
                    <span className="text-primary font-bold">{field.value}h</span>
                  </FormLabel>
                  <FormControl>
                    <Slider 
                      min={0} max={14} step={0.5} 
                      value={[field.value]} 
                      onValueChange={(vals) => field.onChange(vals[0])} 
                      className="py-4"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="mood" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">Energy / Mood</FormLabel>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    <Button 
                      type="button" 
                      variant={field.value === CreateCheckinBodyMood.low ? "default" : "outline"} 
                      className="h-auto py-3 flex-col gap-2"
                      onClick={() => field.onChange(CreateCheckinBodyMood.low)}
                    >
                      <Battery className="w-6 h-6 text-red-500" />
                      <span>Low</span>
                    </Button>
                    <Button 
                      type="button" 
                      variant={field.value === CreateCheckinBodyMood.medium ? "default" : "outline"} 
                      className="h-auto py-3 flex-col gap-2"
                      onClick={() => field.onChange(CreateCheckinBodyMood.medium)}
                    >
                      <BatteryMedium className="w-6 h-6 text-yellow-500" />
                      <span>Medium</span>
                    </Button>
                    <Button 
                      type="button" 
                      variant={field.value === CreateCheckinBodyMood.high ? "default" : "outline"} 
                      className="h-auto py-3 flex-col gap-2"
                      onClick={() => field.onChange(CreateCheckinBodyMood.high)}
                    >
                      <BatteryFull className="w-6 h-6 text-emerald-500" />
                      <span>High</span>
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="timeAvailableMinutes" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base flex justify-between">
                    Time available tomorrow
                    <span className="text-primary font-bold">{field.value} min</span>
                  </FormLabel>
                  <FormDescription>We use this to adapt tomorrow's plan if needed.</FormDescription>
                  <FormControl>
                    <Slider 
                      min={0} max={120} step={5} 
                      value={[field.value]} 
                      onValueChange={(vals) => field.onChange(vals[0])} 
                      className="py-4"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g. My right shoulder feels a bit tight, or I ate out for lunch." 
                      className="resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <Button type="submit" className="w-full h-12 text-lg rounded-xl font-bold" disabled={isPending}>
                {isPending ? "Logging..." : "Log Check-in"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

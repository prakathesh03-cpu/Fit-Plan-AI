import { useGetActivePlan, useGeneratePlan, getGetActivePlanQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dumbbell, Utensils, Lightbulb, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function PlanDetail() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activePlan, isLoading } = useGetActivePlan({
    query: { retry: false }
  });

  const { mutate: generatePlan, isPending: isGenerating } = useGeneratePlan();

  const handleGenerateNewPlan = () => {
    generatePlan({ data: {} }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetActivePlanQueryKey() });
        toast({ title: "New plan generated!", description: "Your updated plan is ready." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to generate plan." });
      }
    });
  };

  if (isLoading) {
    return <div className="p-6 max-w-4xl mx-auto space-y-4 animate-pulse">
      <div className="h-10 bg-muted rounded w-1/2"></div>
      <div className="h-64 bg-muted rounded-xl"></div>
    </div>;
  }

  if (!activePlan) {
    return (
      <div className="p-6 max-w-4xl mx-auto text-center py-20">
        <Dumbbell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Active Plan</h2>
        <p className="text-muted-foreground mb-6">Generate a plan to see your schedule here.</p>
        <Button onClick={handleGenerateNewPlan} disabled={isGenerating}>
          {isGenerating ? "Generating..." : "Generate AI Plan"}
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 mb-8">
        <div>
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground mb-2 hover:bg-primary/80">
            Week {activePlan.weekNumber}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">{activePlan.title}</h1>
          <p className="text-muted-foreground mt-1">{activePlan.goal}</p>
        </div>
        <Button variant="outline" onClick={handleGenerateNewPlan} disabled={isGenerating} className="gap-2">
          <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          Regenerate Plan
        </Button>
      </div>

      {activePlan.adaptationReason && (
        <Card className="mb-8 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Plan Adapted
            </h3>
            <p className="text-sm text-blue-700/80 dark:text-blue-400">{activePlan.adaptationReason}</p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="workouts" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted/50 p-1">
          <TabsTrigger value="workouts" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Dumbbell className="w-4 h-4 mr-2" /> Workouts
          </TabsTrigger>
          <TabsTrigger value="meals" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Utensils className="w-4 h-4 mr-2" /> Meals
          </TabsTrigger>
          <TabsTrigger value="tips" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Lightbulb className="w-4 h-4 mr-2" /> Tips
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="workouts" className="mt-0">
          <Card className="border-none shadow-none bg-transparent">
            <CardContent className="p-0 prose dark:prose-invert prose-orange max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activePlan.workoutPlan}
              </ReactMarkdown>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="meals" className="mt-0">
          <Card className="border-none shadow-none bg-transparent">
            <CardContent className="p-0 prose dark:prose-invert prose-orange max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activePlan.mealPlan}
              </ReactMarkdown>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tips" className="mt-0">
          <Card className="border-none shadow-none bg-transparent">
            <CardContent className="p-0 prose dark:prose-invert prose-orange max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {activePlan.tips}
              </ReactMarkdown>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

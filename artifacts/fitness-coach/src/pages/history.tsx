import { useListPlans, useListCheckins } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle, XCircle, BatteryFull, BatteryMedium, Battery } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function History() {
  const { data: plans, isLoading: isLoadingPlans } = useListPlans({ query: { retry: false } });
  const { data: checkins, isLoading: isLoadingCheckins } = useListCheckins({ query: { retry: false } });

  if (isLoadingPlans || isLoadingCheckins) {
    return <div className="p-6 max-w-4xl mx-auto animate-pulse"><div className="h-64 bg-muted rounded-xl"></div></div>;
  }

  const sortedCheckins = checkins ? [...checkins].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  const sortedPlans = plans ? [...plans].sort((a, b) => b.id - a.id) : [];

  return (
    <div className="p-6 max-w-4xl mx-auto pb-24">
      <h1 className="text-3xl font-extrabold tracking-tight mb-8">History</h1>

      <Tabs defaultValue="checkins" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1">
          <TabsTrigger value="checkins" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Check-ins
          </TabsTrigger>
          <TabsTrigger value="plans" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
            Past Plans
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="checkins" className="mt-0 space-y-4">
          {sortedCheckins.length === 0 ? (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="p-8 text-center text-muted-foreground">
                No check-ins yet. Complete your first daily check-in to start tracking!
              </CardContent>
            </Card>
          ) : (
            sortedCheckins.map(checkin => (
              <Card key={checkin.id} className="overflow-hidden shadow-sm">
                <CardContent className="p-0 flex flex-col sm:flex-row">
                  <div className="bg-muted/50 p-4 sm:w-48 flex items-center gap-3 sm:border-r border-b sm:border-b-0">
                    <CalendarIcon className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <div className="font-semibold">{format(new Date(checkin.date), 'MMM d, yyyy')}</div>
                      <div className="text-xs text-muted-foreground">Score: {checkin.consistencyScore || 0}</div>
                    </div>
                  </div>
                  <div className="p-4 flex-1 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      {checkin.didWorkout ? (
                        <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-muted-foreground shrink-0" />
                      )}
                      <span className="text-sm font-medium">{checkin.didWorkout ? "Worked out" : "Rest day"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {checkin.mood === 'high' ? <BatteryFull className="w-5 h-5 text-emerald-500 shrink-0" /> : 
                       checkin.mood === 'medium' ? <BatteryMedium className="w-5 h-5 text-yellow-500 shrink-0" /> : 
                       <Battery className="w-5 h-5 text-red-500 shrink-0" />}
                      <span className="text-sm font-medium capitalize">{checkin.mood} Mood</span>
                    </div>
                    <div className="col-span-2 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{checkin.sleepHours}h</span> sleep • {checkin.timeAvailableMinutes}m available
                    </div>
                    {checkin.notes && (
                      <div className="col-span-2 bg-muted/30 p-3 rounded-lg text-sm italic">
                        "{checkin.notes}"
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
        
        <TabsContent value="plans" className="mt-0 space-y-4">
          {sortedPlans.length === 0 ? (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="p-8 text-center text-muted-foreground">
                No plans generated yet.
              </CardContent>
            </Card>
          ) : (
            sortedPlans.map(plan => (
              <Card key={plan.id} className={`shadow-sm ${plan.isActive ? 'border-primary shadow-primary/10' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{plan.title}</CardTitle>
                    {plan.isActive && (
                      <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">ACTIVE</span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">Week {plan.weekNumber} • Generated {format(new Date(plan.createdAt), 'MMM d')}</div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm line-clamp-2 mb-2">{plan.goal}</p>
                  {plan.adaptationReason && (
                    <p className="text-xs text-blue-600 bg-blue-50 p-2 rounded line-clamp-1 border border-blue-100">
                      Adapted: {plan.adaptationReason}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

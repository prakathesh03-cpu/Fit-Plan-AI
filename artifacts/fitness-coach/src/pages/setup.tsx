import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useCreateOrUpdateUserProfile, 
  UpsertUserProfileBodyGoal, 
  UpsertUserProfileBodyActivityLevel 
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Dumbbell } from "lucide-react";

const setupSchema = z.object({
  age: z.coerce.number().min(16).max(120),
  weightKg: z.coerce.number().min(30).max(300),
  heightCm: z.coerce.number().min(100).max(250),
  gender: z.string().min(1, "Required"),
  goal: z.enum([
    UpsertUserProfileBodyGoal.fat_loss,
    UpsertUserProfileBodyGoal.muscle_gain,
    UpsertUserProfileBodyGoal.endurance,
    UpsertUserProfileBodyGoal.general_fitness,
    UpsertUserProfileBodyGoal.maintain
  ]),
  activityLevel: z.enum([
    UpsertUserProfileBodyActivityLevel.sedentary,
    UpsertUserProfileBodyActivityLevel.beginner,
    UpsertUserProfileBodyActivityLevel.intermediate,
    UpsertUserProfileBodyActivityLevel.advanced
  ]),
  dietaryRestrictions: z.string().optional(),
  budgetPerDay: z.coerce.number().optional(),
  availableTimeMinutes: z.coerce.number().min(10).max(300),
});

export default function Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { mutate: saveProfile, isPending } = useCreateOrUpdateUserProfile();

  const form = useForm<z.infer<typeof setupSchema>>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      age: 25,
      weightKg: 70,
      heightCm: 175,
      gender: "prefer_not_to_say",
      goal: UpsertUserProfileBodyGoal.general_fitness,
      activityLevel: UpsertUserProfileBodyActivityLevel.beginner,
      dietaryRestrictions: "",
      budgetPerDay: 20,
      availableTimeMinutes: 45,
    }
  });

  function onSubmit(values: z.infer<typeof setupSchema>) {
    saveProfile({ data: values }, {
      onSuccess: () => {
        toast({ title: "Profile saved!", description: "Let's get you set up." });
        setLocation("/dashboard");
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Could not save profile." });
      }
    });
  }

  return (
    <div className="min-h-[100dvh] bg-muted/20 pb-12">
      <div className="max-w-xl mx-auto p-6 pt-12">
        <div className="flex flex-col items-center mb-8">
          <Dumbbell className="h-10 w-10 text-primary mb-4" />
          <h1 className="text-3xl font-extrabold">About You</h1>
          <p className="text-muted-foreground text-center mt-2">
            The more we know, the better your plan will be.
          </p>
        </div>

        <div className="bg-card border rounded-2xl p-6 shadow-sm">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="age" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="gender" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="non_binary">Non-binary</SelectItem>
                        <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="weightKg" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (kg)</FormLabel>
                    <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="heightCm" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (cm)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="goal" render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Goal</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select goal" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value={UpsertUserProfileBodyGoal.fat_loss}>Fat Loss</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyGoal.muscle_gain}>Muscle Gain</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyGoal.endurance}>Endurance</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyGoal.general_fitness}>General Fitness</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyGoal.maintain}>Maintain</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="activityLevel" render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Activity Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select activity level" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value={UpsertUserProfileBodyActivityLevel.sedentary}>Sedentary (Little to no exercise)</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyActivityLevel.beginner}>Beginner (1-2 days/week)</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyActivityLevel.intermediate}>Intermediate (3-4 days/week)</SelectItem>
                      <SelectItem value={UpsertUserProfileBodyActivityLevel.advanced}>Advanced (5+ days/week)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="availableTimeMinutes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Available Time per Workout (minutes)</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="dietaryRestrictions" render={({ field }) => (
                <FormItem>
                  <FormLabel>Dietary Restrictions</FormLabel>
                  <FormControl><Input placeholder="e.g. Vegan, Gluten-free (optional)" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <Button type="submit" className="w-full h-12 text-lg rounded-xl mt-8 font-bold" disabled={isPending}>
                {isPending ? "Saving..." : "Create My Profile"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

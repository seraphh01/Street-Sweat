import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWorkoutSchema } from "@shared/schema";
import { useCreateWorkout } from "@/hooks/use-workouts";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { z } from "zod";
import { Loader2 } from "lucide-react";

// Add specific date string validation if needed for the input type="datetime-local"
const formSchema = insertWorkoutSchema.extend({
  date: z.string().refine((val) => new Date(val) > new Date(), "Date must be in the future"),
});

export default function CreateWorkout() {
  const [, setLocation] = useLocation();
  const mutation = useCreateWorkout();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      locationName: "",
      difficulty: "all_levels",
      type: "basics",
      maxParticipants: 10,
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await mutation.mutateAsync({
        ...data,
        date: new Date(data.date), // Convert string to Date for API
      });
      setLocation("/discover");
    } catch (error) {
      // Error handled in hook
    }
  };

  return (
    <div className="container max-w-xl mx-auto py-8 px-4 pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold uppercase tracking-tight text-foreground">Host a Session</h1>
        <p className="text-muted-foreground">Create a workout and invite the community.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Sunday Morning Statics" className="bg-card" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="basics">Basics (Push/Pull/Dip)</SelectItem>
                      <SelectItem value="freestyle">Freestyle</SelectItem>
                      <SelectItem value="statics">Statics</SelectItem>
                      <SelectItem value="weighted">Weighted</SelectItem>
                      <SelectItem value="endurance">Endurance</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="difficulty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Difficulty</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="all_levels">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Date & Time</FormLabel>
                <FormControl>
                  <Input type="datetime-local" className="bg-card block w-full" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="locationName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Location Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Muscle Beach, Venice" className="bg-card" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Optional: Add a map picker here to set lat/long implicitly */}

          <FormField
            control={form.control}
            name="maxParticipants"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Max Athletes</FormLabel>
                <FormControl>
                  <Input type="number" className="bg-card" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="uppercase text-xs font-bold text-muted-foreground">Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="What's the plan? What should people bring?" className="bg-card min-h-[100px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" size="lg" className="w-full font-bold uppercase tracking-wider h-12" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Workout
          </Button>
        </form>
      </Form>
    </div>
  );
}

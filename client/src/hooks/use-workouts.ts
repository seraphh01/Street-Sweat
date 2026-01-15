import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertWorkout, Workout, User, Participant } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type WorkoutWithDetails = Workout & {
  host: User;
  participants: Participant[];
  participantCount: number;
  isJoined: boolean;
};

export function useWorkouts() {
  return useQuery({
    queryKey: [api.workouts.list.path],
    queryFn: async () => {
      const res = await fetch(api.workouts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workouts");
      return await res.json() as WorkoutWithDetails[];
    },
  });
}

export function useWorkout(id: number) {
  return useQuery({
    queryKey: [api.workouts.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.workouts.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workout");
      return await res.json() as WorkoutWithDetails;
    },
  });
}

export function useCreateWorkout() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertWorkout) => {
      // Ensure numeric/date types are handled
      const formattedData = {
        ...data,
        date: new Date(data.date), // Ensure date object
      };

      const res = await fetch(api.workouts.create.path, {
        method: api.workouts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedData),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create workout");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workouts.list.path] });
      toast({
        title: "Session Created",
        description: "Time to get to work!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useJoinWorkout() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.workouts.join.path, { id });
      const res = await fetch(url, {
        method: api.workouts.join.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to join workout");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workouts.list.path] });
      toast({
        title: "Joined!",
        description: "See you at the bars.",
      });
    },
  });
}

export function useLeaveWorkout() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.workouts.leave.path, { id });
      const res = await fetch(url, {
        method: api.workouts.leave.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to leave workout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workouts.list.path] });
      toast({
        title: "Left Session",
        description: "Your spot has been freed up.",
      });
    },
  });
}

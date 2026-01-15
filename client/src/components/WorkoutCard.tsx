import { Workout, User, Participant } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Users, Trophy } from "lucide-react";
import { format } from "date-fns";
import { useJoinWorkout, useLeaveWorkout } from "@/hooks/use-workouts";
import { useAuth } from "@/hooks/use-auth";

interface WorkoutWithDetails extends Workout {
  host: User;
  participants: Participant[];
  participantCount: number;
  isJoined: boolean;
}

export function WorkoutCard({ workout }: { workout: WorkoutWithDetails }) {
  const { user } = useAuth();
  const joinMutation = useJoinWorkout();
  const leaveMutation = useLeaveWorkout();

  const isHost = user?.id === workout.hostId;
  const isJoined = workout.isJoined;
  const isPending = joinMutation.isPending || leaveMutation.isPending;

  const difficultyColor = {
    beginner: "bg-green-500/10 text-green-500",
    intermediate: "bg-yellow-500/10 text-yellow-500",
    advanced: "bg-red-500/10 text-red-500",
    all_levels: "bg-blue-500/10 text-blue-500",
  };

  return (
    <Card className="w-full bg-card border-border shadow-lg hover:shadow-xl hover:border-border/80 transition-all duration-300 group">
      <CardHeader className="p-4 md:p-6 pb-2">
        <div className="flex justify-between items-start">
          <div className="flex gap-3 items-center">
            <Avatar className="w-10 h-10 border border-primary/20">
              <AvatarImage src={workout.host.profileImageUrl || undefined} />
              <AvatarFallback className="bg-muted text-muted-foreground">
                {workout.host.firstName?.[0]}{workout.host.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-display font-bold text-lg leading-tight uppercase text-foreground group-hover:text-primary transition-colors">
                {workout.title}
              </h3>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Hosted by {workout.host.firstName}
              </p>
            </div>
          </div>
          <Badge 
            variant="outline" 
            className={`capitalize border-0 font-bold ${difficultyColor[workout.difficulty as keyof typeof difficultyColor] || "bg-muted"}`}
          >
            {workout.difficulty.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 md:p-6 py-2 space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {workout.description}
        </p>
        
        <div className="flex flex-col gap-2 pt-2">
          <div className="flex items-center gap-2 text-sm text-foreground/80">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{format(new Date(workout.date), "EEE, MMM d • h:mm a")}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground/80">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="truncate">{workout.locationName}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground/80">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="capitalize">{workout.type}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 md:p-6 pt-2 flex items-center justify-between border-t border-border/50 bg-black/20">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{workout.participantCount} / {workout.maxParticipants || "∞"} Athletes</span>
        </div>

        {!isHost && (
          <Button 
            size="sm" 
            variant={isJoined ? "secondary" : "default"}
            className="font-bold uppercase tracking-wider h-9"
            onClick={() => isJoined ? leaveMutation.mutate(workout.id) : joinMutation.mutate(workout.id)}
            disabled={isPending}
          >
            {isPending ? "Updating..." : isJoined ? "Leave" : "Join Squad"}
          </Button>
        )}
        
        {isHost && (
          <Badge variant="outline" className="border-primary text-primary">HOST</Badge>
        )}
      </CardFooter>
    </Card>
  );
}

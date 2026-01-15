import { useWorkouts } from "@/hooks/use-workouts";
import { MapComponent } from "@/components/Map";
import { Loader2 } from "lucide-react";
import { WorkoutCard } from "@/components/WorkoutCard";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Discover() {
  const { data: workouts, isLoading } = useWorkouts();
  const [view, setView] = useState<'map' | 'list'>('map');

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row relative">
      {/* Mobile Toggle */}
      <div className="md:hidden absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-card border border-border rounded-full p-1 shadow-lg flex">
        <Button 
          size="sm" 
          variant={view === 'map' ? 'default' : 'ghost'} 
          className="rounded-full px-6 h-8 text-xs font-bold uppercase"
          onClick={() => setView('map')}
        >
          Map
        </Button>
        <Button 
          size="sm" 
          variant={view === 'list' ? 'default' : 'ghost'} 
          className="rounded-full px-6 h-8 text-xs font-bold uppercase"
          onClick={() => setView('list')}
        >
          List
        </Button>
      </div>

      {/* Map Side (Full on mobile if map view, half on desktop) */}
      <div className={`w-full md:w-2/3 h-full ${view === 'list' ? 'hidden md:block' : 'block'}`}>
        <MapComponent workouts={workouts || []} />
      </div>

      {/* List Side (Overlay on mobile if list view, sidebar on desktop) */}
      <div className={`
        w-full md:w-1/3 h-full bg-background border-l border-border flex flex-col
        ${view === 'map' ? 'hidden md:flex' : 'flex'}
      `}>
        <div className="p-4 border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-20">
          <h2 className="font-display font-bold text-xl uppercase">Nearby Sessions</h2>
          <p className="text-sm text-muted-foreground">{workouts?.length || 0} active workouts</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24 md:pb-4">
          {workouts?.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
          {workouts?.length === 0 && (
            <div className="text-center py-10">
              <p className="text-muted-foreground">No active workouts found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

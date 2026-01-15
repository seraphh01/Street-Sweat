import { Button } from "@/components/ui/button";
import { Dumbbell, Map, Users, Trophy } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-20 text-center overflow-hidden">
        {/* Background Gradients/Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay z-0" />
        
        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="flex items-center justify-center gap-3 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Dumbbell className="h-12 w-12 text-primary" />
            <h1 className="text-4xl md:text-7xl font-display font-bold tracking-tighter text-foreground">
              OUTDOOR<span className="text-primary">GYM</span>
            </h1>
          </div>
          
          <h2 className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700 delay-150">
            The world is your training ground. Connect with the global street workout community.
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
            <Button 
              size="lg" 
              className="text-lg font-bold px-12 h-14 uppercase tracking-wider shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
              onClick={() => window.location.href = "/api/login"}
            >
              Start Training
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg font-bold px-12 h-14 uppercase tracking-wider bg-transparent border-2 hover:bg-white/5"
            >
              Explore Map
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-8 p-8 max-w-7xl mx-auto w-full relative z-10 bg-card/50 backdrop-blur-sm rounded-t-3xl border-t border-border/50">
        <FeatureCard 
          icon={Map} 
          title="Find Spots" 
          description="Discover the best pull-up bars, dip stations, and parks near you." 
        />
        <FeatureCard 
          icon={Users} 
          title="Join Squads" 
          description="Host sessions or join local crews. Never train alone." 
        />
        <FeatureCard 
          icon={Trophy} 
          title="Level Up" 
          description="Track your consistency, master new skills, and share your progress." 
        />
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="bg-background/80 p-6 rounded-2xl border border-border/50 hover:border-primary/50 transition-colors group">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-xl font-display font-bold mb-2 uppercase">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}

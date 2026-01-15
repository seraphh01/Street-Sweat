import { Link, useLocation } from "wouter";
import { Home, Map, PlusSquare, User, LogOut, Dumbbell } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = [
    { href: "/", icon: Home, label: "Feed" },
    { href: "/discover", icon: Map, label: "Discover" },
    { href: "/workouts/create", icon: PlusSquare, label: "Host" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex items-center justify-between px-6 py-4 bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-8 w-8 text-primary" />
          <span className="text-2xl font-display font-bold tracking-tighter text-foreground">
            OUTDOOR<span className="text-primary">GYM</span>
          </span>
        </div>

        <nav className="flex items-center gap-6">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-md transition-colors cursor-pointer font-medium uppercase text-sm tracking-wide",
                  location === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => logout()}
            className="text-muted-foreground hover:text-destructive transition-colors ml-4"
          >
            <LogOut className="w-4 h-4 mr-2" />
            LOGOUT
          </Button>
        </nav>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 pb-safe">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                  <item.icon 
                    className={cn(
                      "w-6 h-6 mb-1 transition-all duration-200",
                      isActive ? "text-primary -translate-y-1" : "text-muted-foreground"
                    )} 
                  />
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}>
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

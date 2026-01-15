import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Settings, Trophy, MapPin, Instagram } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Profile() {
  const { user, logout } = useAuth();
  const { data: profile, isLoading } = useProfile(user?.id);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-3xl mx-auto py-8 px-4 pb-24">
      {/* Header Card */}
      <Card className="mb-8 border-border bg-card">
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6">
          <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-background shadow-xl">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="text-2xl">{user?.firstName?.[0]}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold uppercase text-foreground">
                  {user?.firstName} {user?.lastName}
                </h1>
                <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground mt-1">
                  {profile?.location && (
                    <span className="flex items-center gap-1 text-sm">
                      <MapPin className="w-3 h-3" /> {profile.location}
                    </span>
                  )}
                  {profile?.instagram && (
                    <a href={`https://instagram.com/${profile.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm hover:text-primary transition-colors">
                      <Instagram className="w-3 h-3" /> @{profile.instagram}
                    </a>
                  )}
                </div>
              </div>
              
              <EditProfileDialog profile={profile} user={user} />
            </div>

            <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-2">
              <Badge variant="outline" className="uppercase tracking-wider border-primary text-primary px-3 py-1">
                {profile?.level || "Beginner"}
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                Consistency: {profile?.consistencyScore || 0}%
              </Badge>
            </div>

            <p className="text-muted-foreground text-sm pt-2 max-w-md mx-auto md:mx-0">
              {profile?.bio || "No bio yet."}
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="stats" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-card border border-border">
          <TabsTrigger value="stats" className="uppercase font-bold text-xs">Stats & Skills</TabsTrigger>
          <TabsTrigger value="history" className="uppercase font-bold text-xs">History</TabsTrigger>
        </TabsList>
        <TabsContent value="stats" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <h3 className="font-display font-bold text-lg uppercase flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" /> Unlocked Skills
              </h3>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile?.skills && (profile.skills as string[]).length > 0 ? (
                  (profile.skills as string[]).map((skill, i) => (
                    <Badge key={i} variant="secondary" className="bg-accent text-foreground border-transparent">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm">No skills added yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history">
          <div className="text-center py-10 border border-dashed border-border rounded-xl">
            <p className="text-muted-foreground">Workout history coming soon...</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EditProfileDialog({ profile, user }: { profile: any, user: any }) {
  const updateMutation = useUpdateProfile();
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [instagram, setInstagram] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setLocation(profile.location || "");
      setInstagram(profile.instagram || "");
    }
  }, [profile]);

  const handleSave = async () => {
    await updateMutation.mutateAsync({ bio, location, instagram });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 h-9 border-muted-foreground/30 text-muted-foreground hover:text-foreground">
          <Settings className="w-4 h-4" />
          Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-wide">Edit Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground">Bio</label>
            <Textarea 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              className="bg-background border-border min-h-[100px]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground">Location</label>
            <Input 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
              className="bg-background border-border"
              placeholder="City, Country"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-muted-foreground">Instagram Username</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-muted-foreground">@</span>
              <Input 
                value={instagram} 
                onChange={(e) => setInstagram(e.target.value)} 
                className="bg-background border-border pl-8"
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={updateMutation.isPending} className="font-bold uppercase">
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

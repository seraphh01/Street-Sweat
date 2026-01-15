import { usePosts, useCreatePost } from "@/hooks/use-posts";
import { PostCard } from "@/components/PostCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Plus, Image as ImageIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Home() {
  const { data: posts, isLoading } = usePosts();
  const { user } = useAuth();
  
  return (
    <div className="container max-w-2xl mx-auto py-6 pb-24 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase tracking-tight">Community Feed</h1>
          <p className="text-muted-foreground text-sm">See what the squad is up to</p>
        </div>
        <CreatePostDialog />
      </div>

      {/* Quick Post Input (Desktop/Top) */}
      <div className="hidden md:flex gap-4 p-4 bg-card rounded-xl border border-border mb-8 items-start">
        <Avatar>
          <AvatarImage src={user?.profileImageUrl || undefined} />
          <AvatarFallback>{user?.firstName?.[0]}</AvatarFallback>
        </Avatar>
        <CreatePostTrigger className="flex-1" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {posts?.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {posts?.length === 0 && (
            <div className="text-center py-20 bg-card/30 rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground">No posts yet. Start the movement.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CreatePostTrigger({ className }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className={`cursor-pointer ${className}`}>
          <div className="bg-background hover:bg-accent/50 text-muted-foreground text-sm p-3 rounded-lg border border-border transition-colors">
            Share your latest PR or workout...
          </div>
        </div>
      </DialogTrigger>
      <CreatePostContent />
    </Dialog>
  );
}

function CreatePostDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="rounded-full w-12 h-12 md:w-auto md:h-10 md:rounded-lg shadow-lg shadow-primary/20 md:shadow-none fixed bottom-20 right-4 md:static z-40">
          <Plus className="w-6 h-6 md:w-4 md:h-4 md:mr-2" />
          <span className="hidden md:inline font-bold uppercase">New Post</span>
        </Button>
      </DialogTrigger>
      <CreatePostContent />
    </Dialog>
  );
}

function CreatePostContent() {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const createMutation = useCreatePost();
  const [open, setOpen] = useState(true); // Controlled by Dialog internally mostly

  const handleSubmit = async () => {
    if (!content.trim()) return;
    await createMutation.mutateAsync({ content, imageUrl, type: "update" });
    setContent("");
    setImageUrl("");
    // Close dialog would typically require lifting state up to Dialog open prop
  };

  return (
    <DialogContent className="sm:max-w-lg bg-card border-border">
      <DialogHeader>
        <DialogTitle className="font-display uppercase tracking-wide">Create Post</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <Textarea 
          placeholder="What did you crush today?" 
          className="min-h-[120px] bg-background border-border focus:ring-primary/20 resize-none text-base"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        
        <div className="flex gap-2 items-center">
          <Input 
            placeholder="Image URL (optional)" 
            className="bg-background border-border"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <ImageIcon className="text-muted-foreground w-5 h-5" />
        </div>

        {imageUrl && (
          <div className="rounded-lg overflow-hidden h-40 bg-background border border-border flex items-center justify-center">
            <img src={imageUrl} alt="Preview" className="h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <Button 
          onClick={handleSubmit} 
          disabled={!content.trim() || createMutation.isPending}
          className="w-full sm:w-auto font-bold uppercase"
        >
          {createMutation.isPending ? "Posting..." : "Post Update"}
        </Button>
      </div>
    </DialogContent>
  );
}

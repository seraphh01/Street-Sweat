import { Post, User, Like, Comment } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { useLikePost, useCommentPost } from "@/hooks/use-posts";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PostWithDetails extends Post {
  author: User;
  likes: Like[];
  comments: (Comment & { author: User })[];
  likeCount: number;
  commentCount: number;
  hasLiked: boolean;
}

export function PostCard({ post }: { post: PostWithDetails }) {
  const likeMutation = useLikePost();
  const commentMutation = useCommentPost();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    commentMutation.mutate({ id: post.id, content: commentText });
    setCommentText("");
  };

  return (
    <Card className="w-full bg-card border-border mb-4">
      <CardHeader className="p-4 flex flex-row items-center gap-3">
        <Avatar className="w-10 h-10">
          <AvatarImage src={post.author.profileImageUrl || undefined} />
          <AvatarFallback>{post.author.firstName?.[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-bold text-sm text-foreground">
            {post.author.firstName} {post.author.lastName}
          </span>
          <span className="text-xs text-muted-foreground uppercase tracking-wide">
            {formatDistanceToNow(new Date(post.createdAt || new Date()), { addSuffix: true })}
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-0 space-y-4">
        <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
          {post.content}
        </p>
        
        {post.imageUrl && (
          <div className="rounded-lg overflow-hidden border border-border">
            <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover max-h-96" />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col p-0">
        <div className="flex w-full items-center justify-between p-2 px-4 border-t border-border">
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn(
              "gap-2 hover:bg-transparent", 
              post.hasLiked ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => likeMutation.mutate(post.id)}
          >
            <Heart className={cn("w-5 h-5", post.hasLiked && "fill-current")} />
            <span className="text-xs font-bold">{post.likeCount}</span>
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-2 text-muted-foreground hover:text-foreground hover:bg-transparent"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs font-bold">{post.commentCount}</span>
          </Button>

          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-transparent">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>

        {showComments && (
          <div className="w-full bg-black/20 p-4 border-t border-border space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-2 items-start">
                  <Avatar className="w-6 h-6 mt-1">
                    <AvatarFallback className="text-[10px]">{comment.author.firstName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="bg-card border border-border rounded-lg rounded-tl-none p-2 text-xs flex-1">
                    <span className="font-bold block text-foreground/80 mb-0.5">{comment.author.firstName}</span>
                    {comment.content}
                  </div>
                </div>
              ))}
              {post.comments.length === 0 && (
                <p className="text-xs text-center text-muted-foreground py-2">No comments yet. Be the first!</p>
              )}
            </div>

            <form onSubmit={handleComment} className="flex gap-2">
              <Input 
                placeholder="Drop a comment..." 
                className="h-9 text-sm bg-background"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <Button size="sm" type="submit" disabled={!commentText.trim() || commentMutation.isPending}>
                Send
              </Button>
            </form>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

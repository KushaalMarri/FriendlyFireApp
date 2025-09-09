import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { User, Friendship } from "@shared/schema";
import { UserPlus, Search, MessageCircle, Check, X } from "lucide-react";

export default function FriendsPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: friends = [] } = useQuery<User[]>({
    queryKey: ["/api/friends"],
  });

  const { data: friendRequests = [] } = useQuery<(Friendship & { requester: User })[]>({
    queryKey: ["/api/friends/requests"],
  });

  const { data: searchResults = [] } = useQuery<User[]>({
    queryKey: ["/api/users/search", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const sendFriendRequestMutation = useMutation({
    mutationFn: async (addresseeId: string) => {
      const res = await apiRequest("POST", "/api/friends/request", { addresseeId });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Friend request sent!",
        description: "Your friend request has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      setSearchQuery("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const acceptFriendRequestMutation = useMutation({
    mutationFn: async (friendshipId: string) => {
      const res = await apiRequest("POST", `/api/friends/${friendshipId}/accept`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Friend request accepted!",
        description: "You are now friends!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
    },
  });

  const declineFriendRequestMutation = useMutation({
    mutationFn: async (friendshipId: string) => {
      await apiRequest("POST", `/api/friends/${friendshipId}/decline`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
    },
  });

  return (
    <section className="fade-in">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold font-serif">Friends</h3>
          <Button variant="ghost" size="sm" className="text-chart-1 hover:text-chart-2 transition-colors" data-testid="button-add-friend">
            <UserPlus className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Friend Search */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Search friends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              data-testid="input-search-friends"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          </div>

          {/* Search Results */}
          {searchQuery.length > 2 && searchResults.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Search Results</p>
              {searchResults.slice(0, 3).map((user) => (
                <div key={user.id} className="flex items-center space-x-3 p-2 hover:bg-white/5 rounded-lg transition-colors" data-testid={`search-result-${user.id}`}>
                  <div className="w-8 h-8 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm" data-testid={`text-user-name-${user.id}`}>{user.displayName}</p>
                    <p className="text-muted-foreground text-xs">@{user.username}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => sendFriendRequestMutation.mutate(user.id)}
                    disabled={sendFriendRequestMutation.isPending}
                    data-testid={`button-send-request-${user.id}`}
                  >
                    <UserPlus className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Friend Requests */}
          {friendRequests.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium mb-3">Pending Requests ({friendRequests.length})</p>
              <div className="space-y-2">
                {friendRequests.map((request) => (
                  <div key={request.id} className="flex items-center space-x-3 p-2 bg-accent/20 rounded-lg" data-testid={`friend-request-${request.id}`}>
                    <div className="w-8 h-8 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {request.requester.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm" data-testid={`text-requester-name-${request.id}`}>
                        {request.requester.displayName}
                      </p>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 bg-chart-2 hover:bg-chart-2/80 text-white rounded-full flex items-center justify-center transition-colors p-0"
                        onClick={() => acceptFriendRequestMutation.mutate(request.id)}
                        disabled={acceptFriendRequestMutation.isPending}
                        data-testid={`button-accept-${request.id}`}
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 bg-destructive hover:bg-destructive/80 text-white rounded-full flex items-center justify-center transition-colors p-0"
                        onClick={() => declineFriendRequestMutation.mutate(request.id)}
                        disabled={declineFriendRequestMutation.isPending}
                        data-testid={`button-decline-${request.id}`}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Online Friends */}
          <div className="space-y-3">
            {friends.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm">No friends yet</p>
                <p className="text-xs text-muted-foreground">Search for users to add as friends!</p>
              </div>
            ) : (
              friends.slice(0, 5).map((friend) => (
                <div key={friend.id} className="flex items-center space-x-3 p-2 hover:bg-white/5 rounded-lg transition-colors" data-testid={`friend-${friend.id}`}>
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white font-semibold">
                      {friend.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-chart-2 border-2 border-white rounded-full"></div>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm" data-testid={`text-friend-name-${friend.id}`}>{friend.displayName}</p>
                    <p className="text-muted-foreground text-xs">Online</p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-chart-1 transition-colors" data-testid={`button-message-${friend.id}`}>
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

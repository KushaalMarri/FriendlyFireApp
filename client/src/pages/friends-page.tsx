import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Friendship } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Search, UserPlus, Users, Check, X, Clock } from "lucide-react";

export default function FriendsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: friends = [] } = useQuery<(Friendship & { friend: User })[]>({
    queryKey: ["/api/friends"],
  });

  const { data: friendRequests = [] } = useQuery<(Friendship & { requester: User })[]>({
    queryKey: ["/api/friends/requests"],
  });

  const { data: sentRequests = [] } = useQuery<(Friendship & { friend: User })[]>({
    queryKey: ["/api/friends/sent"],
  });

  const { data: searchResults = [] } = useQuery<User[]>({
    queryKey: ["/api/users/search", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const sendFriendRequestMutation = useMutation({
    mutationFn: async (friendId: number) => {
      const res = await apiRequest("POST", "/api/friends/request", { friendId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/sent"] });
      toast({
        title: "Friend request sent!",
        description: "Your friend request has been sent successfully.",
      });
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
    mutationFn: async (requestId: number) => {
      const res = await apiRequest("POST", `/api/friends/accept/${requestId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({
        title: "Friend request accepted!",
        description: "You are now friends!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to accept request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rejectFriendRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await apiRequest("DELETE", `/api/friends/reject/${requestId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({
        title: "Friend request rejected",
        description: "The friend request has been rejected.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to reject request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeFriendMutation = useMutation({
    mutationFn: async (friendshipId: number) => {
      const res = await apiRequest("DELETE", `/api/friends/${friendshipId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      toast({
        title: "Friend removed",
        description: "The friend has been removed from your friends list.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to remove friend",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getFriendshipStatus = (userId: string) => {
    if (friends.some(f => f.friend.id === userId)) return "friends";
    if (sentRequests.some(r => r.friend.id === userId)) return "pending";
    if (friendRequests.some(r => r.requester.id === userId)) return "received";
    return "none";
  };

  const UserCard = ({ user: targetUser, showActions = true }: { user: User; showActions?: boolean }) => {
    const status = getFriendshipStatus(targetUser.id);
    const friendshipId = friends.find(f => f.friend.id === targetUser.id)?.id;
    const requestId = friendRequests.find(r => r.requester.id === targetUser.id)?.id;

    return (
      <Card className="group hover:shadow-xl transition-all duration-300 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold">
                  {targetUser.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-white">{targetUser.username}</h3>
                <p className="text-white/70 text-sm">{targetUser.totalPoints || 0} points</p>
              </div>
            </div>
            
            {showActions && targetUser.id !== user?.id && (
              <div className="flex gap-2">
                {status === "none" && (
                  <Button
                    size="sm"
                    onClick={() => sendFriendRequestMutation.mutate(Number(targetUser.id))}
                    disabled={sendFriendRequestMutation.isPending}
                    className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white border-0"
                    data-testid={`button-add-friend-${targetUser.id}`}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Add Friend
                  </Button>
                )}
                
                {status === "pending" && (
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                )}
                
                {status === "received" && requestId && (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={() => acceptFriendRequestMutation.mutate(Number(requestId))}
                      disabled={acceptFriendRequestMutation.isPending}
                      className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white border-0"
                      data-testid={`button-accept-${requestId}`}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => rejectFriendRequestMutation.mutate(Number(requestId))}
                      disabled={rejectFriendRequestMutation.isPending}
                      className="border-white/20 text-white hover:bg-white/10"
                      data-testid={`button-reject-${requestId}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                
                {status === "friends" && friendshipId && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeFriendMutation.mutate(Number(friendshipId))}
                    disabled={removeFriendMutation.isPending}
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                    data-testid={`button-remove-friend-${friendshipId}`}
                  >
                    Remove
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Friends</h1>
            <p className="text-white/80">Connect with friends and build your network</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <Users className="h-4 w-4 mr-1" />
              {friends.length} friends
            </Badge>
          </div>
        </div>

        {/* Search */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
              <Input
                placeholder="Search for friends by username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                data-testid="input-search-friends"
              />
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {searchQuery.length > 2 && (
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Search className="h-5 w-5" />
                Search Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {searchResults.length > 0 ? (
                searchResults.map(searchUser => (
                  <UserCard key={searchUser.id} user={searchUser} />
                ))
              ) : (
                <div className="text-center py-8 text-white/50">
                  No users found matching "{searchQuery}"
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Friends Tabs */}
        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="friends" className="data-[state=active]:bg-white/20 text-white">
              Friends ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="data-[state=active]:bg-white/20 text-white">
              Requests ({friendRequests.length})
            </TabsTrigger>
            <TabsTrigger value="sent" className="data-[state=active]:bg-white/20 text-white">
              Sent ({sentRequests.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="friends" className="mt-6">
            <div className="space-y-4">
              {friends.map(friendship => (
                <UserCard key={friendship.id} user={friendship.friend} />
              ))}
              {friends.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-white/50 text-lg">No friends yet</div>
                  <p className="text-white/30 mt-2">Search for users above to add your first friend</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="requests" className="mt-6">
            <div className="space-y-4">
              {friendRequests.map(request => (
                <UserCard key={request.id} user={request.requester} />
              ))}
              {friendRequests.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-white/50 text-lg">No pending requests</div>
                  <p className="text-white/30 mt-2">Friend requests will appear here</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="sent" className="mt-6">
            <div className="space-y-4">
              {sentRequests.map(request => (
                <UserCard key={request.id} user={request.friend} showActions={false} />
              ))}
              {sentRequests.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-white/50 text-lg">No sent requests</div>
                  <p className="text-white/30 mt-2">Friend requests you've sent will appear here</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
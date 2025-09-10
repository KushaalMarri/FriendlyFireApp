import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CreateChallengeModal from "@/components/create-challenge-modal";
import { Challenge, ChallengeParticipant, User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Users, Calendar, Target, Trophy, Filter, Clock, CheckCircle, Camera } from "lucide-react";

export default function ChallengesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "numeric" | "boolean" | "photo">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "upcoming" | "completed">("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const { data: myParticipations = [] } = useQuery<ChallengeParticipant[]>({
    queryKey: ["/api/challenges/my-participations"],
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      const res = await apiRequest("POST", `/api/challenges/${challengeId}/join`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/challenges/my-participations"] });
      toast({
        title: "Challenge joined!",
        description: "You've successfully joined the challenge.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to join challenge",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const leaveChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      const res = await apiRequest("DELETE", `/api/challenges/${challengeId}/leave`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/challenges/my-participations"] });
      toast({
        title: "Left challenge",
        description: "You've left the challenge.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to leave challenge",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredChallenges = challenges.filter(challenge => {
    // Search filter
    const matchesSearch = challenge.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challenge.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Type filter
    const matchesType = filterType === "all" || challenge.type === filterType;
    
    // Status filter
    const now = new Date();
    const startDate = new Date(challenge.startDate);
    const endDate = new Date(challenge.endDate);
    
    let matchesStatus = true;
    if (filterStatus === "active") {
      matchesStatus = now >= startDate && now <= endDate;
    } else if (filterStatus === "upcoming") {
      matchesStatus = now < startDate;
    } else if (filterStatus === "completed") {
      matchesStatus = now > endDate;
    }
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const myChallenges = challenges.filter(challenge => challenge.createdBy === user?.id);
  const joinedChallenges = challenges.filter(challenge => 
    myParticipations.some(p => p.challengeId === challenge.id)
  );

  const isParticipating = (challengeId: string | number) => {
    return myParticipations.some(p => p.challengeId && p.challengeId.toString() === challengeId.toString());
  };

  const getChallengeStatus = (challenge: Challenge) => {
    const now = new Date();
    const startDate = new Date(challenge.startDate);
    const endDate = new Date(challenge.endDate);
    
    if (now < startDate) return "upcoming";
    if (now > endDate) return "completed";
    return "active";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "upcoming": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "completed": return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "numeric": return <Target className="h-4 w-4" />;
      case "boolean": return <CheckCircle className="h-4 w-4" />;
      case "photo": return <Camera className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const ChallengeCard = ({ challenge }: { challenge: Challenge }) => {
    const status = getChallengeStatus(challenge);
    const participating = isParticipating(challenge.id);
    const isOwner = challenge.createdBy === user?.id;

    return (
      <Card 
        key={challenge.id}
        className="group hover:shadow-xl transition-all duration-300 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15"
        data-testid={`card-challenge-${challenge.id}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              {getTypeIcon(challenge.type)}
              <CardTitle className="text-lg font-semibold text-white">
                {challenge.title}
              </CardTitle>
            </div>
            <Badge className={`${getStatusColor(status)} capitalize`}>
              {status}
            </Badge>
          </div>
          <p className="text-white/70 text-sm leading-relaxed">
            {challenge.description}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-white/70">
              <Calendar className="h-4 w-4" />
              <span>{new Date(challenge.startDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-white/70">
              <Clock className="h-4 w-4" />
              <span>{new Date(challenge.endDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-white/70">
              <Users className="h-4 w-4" />
              <span>0 participants</span>
            </div>
            {challenge.type === "numeric" && challenge.targetValue && (
              <div className="flex items-center gap-2 text-white/70">
                <Trophy className="h-4 w-4" />
                <span>Goal: {challenge.targetValue} {challenge.unit}</span>
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            {!isOwner && !participating && status === "active" && (
              <Button 
                onClick={() => joinChallengeMutation.mutate(Number(challenge.id))}
                disabled={joinChallengeMutation.isPending}
                className="flex-1 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0"
                data-testid={`button-join-${challenge.id}`}
              >
                {joinChallengeMutation.isPending ? "Joining..." : "Join Challenge"}
              </Button>
            )}
            
            {!isOwner && participating && (
              <Button 
                onClick={() => leaveChallengeMutation.mutate(Number(challenge.id))}
                disabled={leaveChallengeMutation.isPending}
                variant="outline"
                className="flex-1 border-white/20 text-white hover:bg-white/10"
                data-testid={`button-leave-${challenge.id}`}
              >
                {leaveChallengeMutation.isPending ? "Leaving..." : "Leave Challenge"}
              </Button>
            )}
            
            {isOwner && (
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                Created by you
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Challenges</h1>
            <p className="text-white/80">Discover and join exciting challenges with friends</p>
          </div>
          <Button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white border-0 shadow-lg"
            data-testid="button-create-challenge"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Challenge
          </Button>
        </div>

        {/* Filters */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
                <Input
                  placeholder="Search challenges..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                  data-testid="input-search-challenges"
                />
              </div>
              
              <Select value={filterType} onValueChange={(value) => setFilterType(value as any)}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white" data-testid="select-filter-type">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="numeric">Numeric</SelectItem>
                  <SelectItem value="boolean">Boolean</SelectItem>
                  <SelectItem value="photo">Photo</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as any)}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white" data-testid="select-filter-status">
                  <Clock className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Challenge Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="all" className="data-[state=active]:bg-white/20 text-white">
              All Challenges ({filteredChallenges.length})
            </TabsTrigger>
            <TabsTrigger value="my" className="data-[state=active]:bg-white/20 text-white">
              My Challenges ({myChallenges.length})
            </TabsTrigger>
            <TabsTrigger value="joined" className="data-[state=active]:bg-white/20 text-white">
              Joined Challenges ({joinedChallenges.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
              {filteredChallenges.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="text-white/50 text-lg">No challenges found</div>
                  <p className="text-white/30 mt-2">Try adjusting your filters or create a new challenge</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="my" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
              {myChallenges.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="text-white/50 text-lg">You haven't created any challenges yet</div>
                  <p className="text-white/30 mt-2">Create your first challenge to get started</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="joined" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {joinedChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
              {joinedChallenges.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <div className="text-white/50 text-lg">You haven't joined any challenges yet</div>
                  <p className="text-white/30 mt-2">Browse and join challenges to start competing</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <CreateChallengeModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
}
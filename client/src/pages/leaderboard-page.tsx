import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Challenge, ChallengeParticipant, User, ProgressEntry } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Trophy, Medal, Award, Crown, TrendingUp, Calendar, Target } from "lucide-react";

interface LeaderboardEntry extends ChallengeParticipant {
  user: User;
  progress: ProgressEntry[];
  totalProgress: number;
  rank: number;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>("all");

  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const { data: globalLeaderboard = [] } = useQuery<(User & { totalPoints: number; challengesWon: number })[]>({
    queryKey: ["/api/leaderboard/global"],
  });

  const { data: challengeLeaderboard = [] } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard/challenge", selectedChallengeId],
    enabled: selectedChallengeId !== "all" && selectedChallengeId !== "",
  });

  const activeChallenges = challenges.filter(challenge => {
    const now = new Date();
    const startDate = new Date(challenge.startDate);
    const endDate = new Date(challenge.endDate);
    return now >= startDate && now <= endDate;
  });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-5 w-5 text-yellow-400" />;
      case 2: return <Medal className="h-5 w-5 text-gray-300" />;
      case 3: return <Award className="h-5 w-5 text-amber-600" />;
      default: return <div className="h-5 w-5 flex items-center justify-center text-white/70 font-bold text-sm">{rank}</div>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "bg-gradient-to-r from-yellow-400 to-orange-500";
      case 2: return "bg-gradient-to-r from-gray-300 to-gray-400";
      case 3: return "bg-gradient-to-r from-amber-600 to-amber-700";
      default: return "bg-gradient-to-r from-blue-500 to-purple-500";
    }
  };

  const GlobalLeaderboardCard = ({ userEntry, rank }: { userEntry: User & { totalPoints: number; challengesWon: number }; rank: number }) => {
    const isCurrentUser = userEntry.id === user?.id;
    
    return (
      <Card className={`group hover:shadow-xl transition-all duration-300 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 ${isCurrentUser ? 'ring-2 ring-yellow-400/50' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex items-center justify-center w-12 h-12 rounded-full ${getRankColor(rank)}`}>
                {getRankIcon(rank)}
              </div>
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold">
                  {userEntry.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  {userEntry.username}
                  {isCurrentUser && <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">You</Badge>}
                </h3>
                <div className="flex items-center gap-4 text-sm text-white/70">
                  <span>{userEntry.totalPoints} points</span>
                  <span>{userEntry.challengesWon} challenges won</span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-white">#{rank}</div>
              <div className="text-white/50 text-sm">Global Rank</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ChallengeLeaderboardCard = ({ entry }: { entry: LeaderboardEntry }) => {
    const isCurrentUser = entry.user.id === user?.id;
    const challenge = challenges.find(c => c.id === entry.challengeId);
    
    return (
      <Card className={`group hover:shadow-xl transition-all duration-300 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 ${isCurrentUser ? 'ring-2 ring-yellow-400/50' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex items-center justify-center w-12 h-12 rounded-full ${getRankColor(entry.rank)}`}>
                {getRankIcon(entry.rank)}
              </div>
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold">
                  {entry.user.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  {entry.user.username}
                  {isCurrentUser && <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">You</Badge>}
                </h3>
                <div className="flex items-center gap-4 text-sm text-white/70">
                  <span>{entry.totalProgress} {challenge?.unit || 'points'}</span>
                  <span>{entry.progress.length} entries</span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-white">#{entry.rank}</div>
              <div className="text-white/50 text-sm">Challenge Rank</div>
            </div>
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
            <h1 className="text-3xl font-bold text-white mb-2">Leaderboards</h1>
            <p className="text-white/80">See how you rank against other competitors</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <TrendingUp className="h-4 w-4 mr-1" />
              Live Rankings
            </Badge>
          </div>
        </div>

        {/* Challenge Selector */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <label className="text-white font-medium">View Leaderboard:</label>
              <Select value={selectedChallengeId} onValueChange={setSelectedChallengeId}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white md:w-64" data-testid="select-challenge-leaderboard">
                  <SelectValue placeholder="Select a challenge" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Global Leaderboard</SelectItem>
                  {activeChallenges.map(challenge => (
                    <SelectItem key={challenge.id} value={challenge.id.toString()}>
                      {challenge.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Global Leaderboard */}
        {selectedChallengeId === "all" && (
          <div className="space-y-4">
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-yellow-400" />
                  Global Leaderboard
                </CardTitle>
                <p className="text-white/70">Top performers across all challenges</p>
              </CardHeader>
            </Card>
            
            <div className="space-y-4">
              {globalLeaderboard.map((userEntry, index) => (
                <GlobalLeaderboardCard 
                  key={userEntry.id} 
                  userEntry={userEntry} 
                  rank={index + 1} 
                />
              ))}
              {globalLeaderboard.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-white/50 text-lg">No rankings yet</div>
                  <p className="text-white/30 mt-2">Complete challenges to appear on the leaderboard</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Challenge-Specific Leaderboard */}
        {selectedChallengeId !== "all" && selectedChallengeId !== "" && (
          <div className="space-y-4">
            {(() => {
              const challenge = challenges.find(c => c.id.toString() === selectedChallengeId);
              return (
                <Card className="bg-white/10 backdrop-blur-md border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Target className="h-6 w-6 text-blue-400" />
                      {challenge?.title} Leaderboard
                    </CardTitle>
                    <div className="flex items-center gap-4 text-white/70 text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {challenge && new Date(challenge.startDate).toLocaleDateString()} - {challenge && new Date(challenge.endDate).toLocaleDateString()}
                      </span>
                      {challenge?.type === "numeric" && challenge.targetValue && (
                        <span>Goal: {challenge.targetValue} {challenge.unit}</span>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              );
            })()}
            
            <div className="space-y-4">
              {challengeLeaderboard.map(entry => (
                <ChallengeLeaderboardCard key={entry.id} entry={entry} />
              ))}
              {challengeLeaderboard.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-white/50 text-lg">No participants yet</div>
                  <p className="text-white/30 mt-2">Be the first to join this challenge and start competing</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
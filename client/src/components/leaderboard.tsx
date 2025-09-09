import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Challenge, ChallengeParticipant, User } from "@shared/schema";
import { Trophy, TrendingUp } from "lucide-react";

export default function Leaderboard() {
  // For demo purposes, using first challenge ID
  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const firstChallengeId = challenges[0]?.id;

  const { data: leaderboard = [] } = useQuery<(ChallengeParticipant & { user: User })[]>({
    queryKey: ["/api/challenges", firstChallengeId, "leaderboard"],
    enabled: !!firstChallengeId,
  });

  return (
    <section className="fade-in">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold font-serif">Live Leaderboard</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-chart-2 rounded-full notification-dot"></div>
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
        </div>

        <div className="space-y-3">
          {leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No participants yet</p>
              <p className="text-sm text-muted-foreground">Join a challenge to see the leaderboard!</p>
            </div>
          ) : (
            leaderboard.slice(0, 5).map((participant, index) => (
              <div 
                key={participant.id} 
                className="leaderboard-item flex items-center space-x-3 p-3 rounded-xl"
                data-testid={`leaderboard-item-${index}`}
              >
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                  index === 0 
                    ? 'bg-gradient-to-r from-chart-1 to-chart-2 text-white' 
                    : 'bg-muted text-foreground'
                }`}>
                  {index === 0 ? <Trophy className="w-4 h-4" /> : index + 1}
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white font-semibold">
                  {participant.user.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-semibold" data-testid={`text-participant-name-${index}`}>
                    {participant.user.displayName}
                  </p>
                  <p className="text-muted-foreground text-sm" data-testid={`text-participant-points-${index}`}>
                    {participant.totalPoints || 0} points
                  </p>
                </div>
                <div className="text-right">
                  <div className="w-12 h-2 bg-muted rounded-full">
                    <div 
                      className={`h-2 bg-gradient-to-r ${
                        index === 0 ? 'from-chart-1 to-chart-2' : 
                        index === 1 ? 'from-chart-2 to-chart-4' : 
                        'from-chart-3 to-chart-5'
                      } rounded-full`}
                      style={{ 
                        width: `${Math.min((participant.totalPoints || 0) / Math.max(...leaderboard.map(p => p.totalPoints || 0)) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {leaderboard.length > 0 && (
          <Button 
            variant="ghost"
            className="w-full mt-4 text-chart-1 hover:text-chart-2 transition-colors font-medium text-sm"
            data-testid="button-view-full-leaderboard"
          >
            View Full Leaderboard →
          </Button>
        )}
      </div>
    </section>
  );
}

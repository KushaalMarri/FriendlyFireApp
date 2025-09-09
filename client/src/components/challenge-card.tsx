import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Challenge, ChallengeParticipant, User } from "@shared/schema";
import { Camera, Users, TrendingUp } from "lucide-react";

interface ChallengeCardProps {
  challenge: Challenge;
  onUpdateProgress: () => void;
}

export default function ChallengeCard({ challenge, onUpdateProgress }: ChallengeCardProps) {
  const { data: participants = [] } = useQuery<(ChallengeParticipant & { user: User })[]>({
    queryKey: ["/api/challenges", challenge.id, "participants"],
  });

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case 'numeric':
        return <TrendingUp className="text-chart-2 text-lg" />;
      case 'photo':
        return <Camera className="text-chart-3 text-lg" />;
      default:
        return <Users className="text-chart-4 text-lg" />;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'from-chart-2 to-chart-4';
    if (progress >= 50) return 'from-chart-3 to-chart-5';
    return 'from-chart-1 to-chart-2';
  };

  // Calculate progress percentage
  const currentProgress = participants.find(p => p.userId)?.currentProgress || 0;
  const targetValue = challenge.targetValue || 100;
  const progressPercentage = Math.min((currentProgress / targetValue) * 100, 100);

  return (
    <div className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1" data-testid={`card-challenge-${challenge.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-xl font-semibold mb-2" data-testid={`text-challenge-title-${challenge.id}`}>
            {challenge.title}
          </h4>
          <p className="text-muted-foreground text-sm" data-testid={`text-challenge-description-${challenge.id}`}>
            {challenge.description}
          </p>
        </div>
        <div className="w-12 h-12 bg-chart-2/20 rounded-xl flex items-center justify-center">
          {getChallengeIcon(challenge.type)}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span>Progress</span>
          <span className="font-semibold" data-testid={`text-progress-${challenge.id}`}>
            {progressPercentage.toFixed(1)}% ({currentProgress}/{targetValue} {challenge.unit || 'points'})
          </span>
        </div>
        <Progress 
          value={progressPercentage} 
          className="h-2"
          data-testid={`progress-bar-${challenge.id}`}
        />
        <div className="flex justify-between items-center">
          <div className="flex -space-x-2">
            {participants.slice(0, 4).map((participant, index) => (
              <div
                key={participant.id}
                className="w-8 h-8 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white text-xs font-semibold border-2 border-white"
                title={participant.user.displayName}
                data-testid={`avatar-participant-${index}`}
              >
                {participant.user.displayName.charAt(0).toUpperCase()}
              </div>
            ))}
            {participants.length > 4 && (
              <div className="w-8 h-8 bg-muted rounded-full border-2 border-white flex items-center justify-center text-xs font-semibold" data-testid="text-more-participants">
                +{participants.length - 4}
              </div>
            )}
          </div>
          <Button 
            className={`bg-gradient-to-r ${getProgressColor(progressPercentage)} hover:opacity-80 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors`}
            onClick={onUpdateProgress}
            data-testid={`button-update-progress-${challenge.id}`}
          >
            Update Progress
          </Button>
        </div>
      </div>
    </div>
  );
}

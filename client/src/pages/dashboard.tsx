import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/lib/websocket";
import { Button } from "@/components/ui/button";
import { Bell, Flame, Plus, Search, UserPlus, Target, Users, Trophy } from "lucide-react";
import { Challenge, Notification } from "@shared/schema";
import { Link } from "wouter";
import ChallengeCard from "@/components/challenge-card";
import Leaderboard from "@/components/leaderboard";
import FriendsPanel from "@/components/friends-panel";
import CreateChallengeModal from "@/components/create-challenge-modal";
import ProgressModal from "@/components/progress-modal";
import NotificationToast from "@/components/notification-toast";

export default function Dashboard() {
  const { user, logoutMutation } = useAuth();
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [realtimeNotification, setRealtimeNotification] = useState<any>(null);

  const { data: challenges = [], isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const unreadNotifications = notifications.filter(n => !n.isRead);

  // WebSocket connection for real-time updates
  useWebSocket((message) => {
    switch (message.type) {
      case 'progress_update':
        setRealtimeNotification({
          type: 'progress',
          title: 'Progress Update',
          message: `${message.data.user.displayName} updated their progress!`,
        });
        break;
      case 'participant_joined':
        setRealtimeNotification({
          type: 'participant',
          title: 'New Participant',
          message: `${message.data.user.displayName} joined a challenge!`,
        });
        break;
    }
  });

  const handleUpdateProgress = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
    setShowProgressModal(true);
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Beautiful gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-muted to-accent opacity-80 -z-10"></div>
      
      {/* Floating geometric shapes */}
      <div className="fixed top-20 left-10 w-32 h-32 bg-chart-3 rounded-full opacity-10 blur-xl -z-10"></div>
      <div className="fixed bottom-20 right-10 w-48 h-48 bg-chart-1 rounded-full opacity-10 blur-xl -z-10"></div>
      <div className="fixed top-1/2 left-1/2 w-24 h-24 bg-chart-2 rounded-full opacity-10 blur-xl -z-10"></div>

      {/* Header Navigation */}
      <header className="sticky top-0 z-50 w-full">
        <nav className="glass-card mx-4 mt-4 rounded-2xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-chart-1 to-chart-2 rounded-xl flex items-center justify-center">
                  <Flame className="text-white text-lg" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
                  FriendlyFire
                </h1>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-foreground hover:text-chart-1 transition-colors font-medium">Dashboard</a>
              <a href="#" className="text-foreground hover:text-chart-1 transition-colors font-medium">Challenges</a>
              <a href="#" className="text-foreground hover:text-chart-1 transition-colors font-medium">Friends</a>
              <a href="#" className="text-foreground hover:text-chart-1 transition-colors font-medium">Leaderboard</a>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notification Bell */}
              <div className="relative">
                <Button variant="ghost" size="sm" className="p-2 hover:bg-white/10 rounded-lg" data-testid="button-notifications">
                  <Bell className="text-lg" />
                  {unreadNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center notification-dot" data-testid="text-notification-count">
                      {unreadNotifications.length}
                    </span>
                  )}
                </Button>
              </div>

              {/* User Avatar */}
              <div className="relative">
                <Button
                  variant="ghost"
                  onClick={() => logoutMutation.mutate()}
                  className="flex items-center space-x-2"
                  data-testid="button-logout"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-chart-1 to-chart-2 rounded-full flex items-center justify-center text-white font-semibold">
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:block">{user.displayName}</span>
                </Button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <section className="fade-in">
          <div className="glass-card rounded-3xl p-8 text-center">
            <h2 className="text-4xl font-bold mb-4 font-serif">Welcome back, {user.displayName}!</h2>
            <p className="text-muted-foreground text-lg mb-6">Ready to crush your goals today? You have {challenges.length} active challenges waiting.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button 
                className="floating-action text-white px-6 py-3 rounded-xl font-semibold"
                onClick={() => setShowCreateChallenge(true)}
                data-testid="button-create-challenge"
              >
                <Plus className="mr-2" />
                Create Challenge
              </Button>
              <Button 
                variant="secondary"
                className="glass-dark text-foreground px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition-colors"
                data-testid="button-find-challenges"
              >
                <Search className="mr-2" />
                Find Challenges
              </Button>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Dashboard Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Active Challenges Section */}
            <section className="fade-in">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold font-serif">Active Challenges</h3>
                <Button variant="ghost" className="text-chart-1 hover:text-chart-2 transition-colors font-medium" data-testid="link-view-all-challenges">
                  View All →
                </Button>
              </div>

              {challengesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="glass-card rounded-2xl p-6 animate-pulse">
                      <div className="h-4 bg-muted rounded mb-4"></div>
                      <div className="h-3 bg-muted rounded mb-6"></div>
                      <div className="h-2 bg-muted rounded"></div>
                    </div>
                  ))}
                </div>
              ) : challenges.length === 0 ? (
                <div className="glass-card rounded-2xl p-8 text-center">
                  <p className="text-muted-foreground mb-4">No active challenges yet!</p>
                  <Button 
                    onClick={() => setShowCreateChallenge(true)}
                    className="floating-action text-white"
                    data-testid="button-create-first-challenge"
                  >
                    Create Your First Challenge
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {challenges.map((challenge) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      onUpdateProgress={() => handleUpdateProgress(challenge.id)}
                    />
                  ))}
                  
                  {/* Quick Progress Update Card */}
                  <div className="glass-card rounded-2xl p-6 bg-gradient-to-br from-chart-1/10 to-chart-2/10">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-chart-1 to-chart-2 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Plus className="text-white text-2xl" />
                      </div>
                      <h4 className="text-xl font-semibold mb-2">Quick Update</h4>
                      <p className="text-muted-foreground text-sm mb-4">Add photo proof or update your progress instantly</p>
                      <Button 
                        className="w-full bg-gradient-to-r from-chart-1 to-chart-2 hover:from-chart-1/80 hover:to-chart-2/80 text-white py-3 rounded-xl font-medium transition-all"
                        onClick={() => setShowProgressModal(true)}
                        data-testid="button-quick-progress"
                      >
                        <Plus className="mr-2" />
                        Add Progress
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Recent Activity Section */}
            <section className="fade-in">
              <h3 className="text-2xl font-bold mb-6 font-serif">Recent Activity</h3>
              <div className="glass-card rounded-2xl p-6">
                <div className="space-y-4">
                  {notifications.slice(0, 3).map((notification) => (
                    <div key={notification.id} className="flex items-center space-x-4 p-4 hover:bg-white/5 rounded-xl transition-colors" data-testid={`activity-${notification.id}`}>
                      <div className="w-12 h-12 bg-chart-2/20 rounded-full flex items-center justify-center">
                        <Bell className="w-5 h-5 text-chart-2" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{notification.title}</p>
                        <p className="text-muted-foreground text-sm">{notification.message}</p>
                      </div>
                    </div>
                  ))}
                  
                  {notifications.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No recent activity</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Content */}
          <div className="space-y-8">
            <Leaderboard />
            <FriendsPanel />
            
            {/* Statistics Card */}
            <section className="fade-in">
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-6 font-serif">Your Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Points</span>
                    <span className="font-bold text-lg" data-testid="text-total-points">{user.totalPoints || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Active Challenges</span>
                    <span className="font-bold text-lg text-chart-2" data-testid="text-active-challenges">{challenges.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Notifications</span>
                    <span className="font-bold text-lg text-chart-3" data-testid="text-notifications">{unreadNotifications.length}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <div className="relative group">
          <Button 
            className="floating-action w-14 h-14 rounded-full text-white flex items-center justify-center"
            data-testid="button-floating-action"
          >
            <Plus className="text-xl" />
          </Button>
          
          {/* Quick action menu */}
          <div className="absolute bottom-16 right-0 glass-card rounded-2xl p-2 space-y-2 hidden group-hover:block">
            <Button 
              variant="ghost"
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/10 rounded-xl transition-colors text-left"
              onClick={() => setShowProgressModal(true)}
              data-testid="button-quick-progress-floating"
            >
              <div className="w-6 h-6 bg-chart-1 rounded-full" />
              <span className="text-sm font-medium">Quick Progress</span>
            </Button>
            <Button 
              variant="ghost"
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/10 rounded-xl transition-colors text-left"
              onClick={() => setShowCreateChallenge(true)}
              data-testid="button-new-challenge-floating"
            >
              <div className="w-6 h-6 bg-chart-2 rounded-full" />
              <span className="text-sm font-medium">New Challenge</span>
            </Button>
            <Button 
              variant="ghost"
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/10 rounded-xl transition-colors text-left"
              data-testid="button-invite-friend-floating"
            >
              <UserPlus className="w-5 h-5 text-chart-3" />
              <span className="text-sm font-medium">Invite Friend</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateChallengeModal 
        isOpen={showCreateChallenge}
        onClose={() => setShowCreateChallenge(false)}
      />
      
      <ProgressModal
        isOpen={showProgressModal}
        onClose={() => setShowProgressModal(false)}
        challengeId={selectedChallengeId}
      />

      {/* Real-time Notifications */}
      {realtimeNotification && (
        <NotificationToast
          notification={realtimeNotification}
          onClose={() => setRealtimeNotification(null)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Trophy, UserPlus, TrendingUp } from "lucide-react";

interface NotificationToastProps {
  notification: {
    type: string;
    title: string;
    message: string;
  };
  onClose: () => void;
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation
    const timer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto-hide after 5 seconds
    const autoHideTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for animation to complete
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(autoHideTimer);
    };
  }, [onClose]);

  const getIcon = () => {
    switch (notification.type) {
      case 'progress':
        return <TrendingUp className="text-chart-2" />;
      case 'participant':
        return <UserPlus className="text-chart-3" />;
      default:
        return <Trophy className="text-chart-1" />;
    }
  };

  const getIconBg = () => {
    switch (notification.type) {
      case 'progress':
        return 'bg-chart-2/20';
      case 'participant':
        return 'bg-chart-3/20';
      default:
        return 'bg-chart-1/20';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-60">
      <div 
        className={`glass-card rounded-xl p-4 max-w-sm transition-all duration-300 ${
          isVisible ? 'slide-in opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
        }`}
        data-testid="notification-toast"
      >
        <div className="flex items-start space-x-3">
          <div className={`w-10 h-10 ${getIconBg()} rounded-full flex items-center justify-center flex-shrink-0`}>
            {getIcon()}
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm" data-testid="notification-title">{notification.title}</p>
            <p className="text-muted-foreground text-xs" data-testid="notification-message">{notification.message}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            data-testid="button-close-notification"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

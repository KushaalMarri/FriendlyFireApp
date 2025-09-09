import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertChallengeSchema, insertProgressSchema, insertFriendshipSchema } from "@shared/schema";

// File upload configuration
const upload = multer({
  dest: 'public/uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

// WebSocket connection management
const wsConnections = new Map<string, WebSocket>();

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
}

export function registerRoutes(app: Express): Server {
  setupAuth(app);

  // Challenge routes
  app.post("/api/challenges", requireAuth, async (req, res, next) => {
    try {
      const validatedData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(validatedData, req.user!.id);
      res.status(201).json(challenge);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/challenges", requireAuth, async (req, res, next) => {
    try {
      const challenges = await storage.getUserChallenges(req.user!.id);
      res.json(challenges);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/challenges/public", requireAuth, async (req, res, next) => {
    try {
      const challenges = await storage.getPublicChallenges();
      res.json(challenges);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/challenges/:id/join", requireAuth, async (req, res, next) => {
    try {
      const participant = await storage.joinChallenge(req.params.id, req.user!.id);
      
      // Broadcast to challenge participants
      broadcastToChallengeRoom(req.params.id, {
        type: 'participant_joined',
        data: { participant, user: req.user }
      });
      
      res.status(201).json(participant);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/challenges/:id/participants", requireAuth, async (req, res, next) => {
    try {
      const participants = await storage.getChallengeParticipants(req.params.id);
      res.json(participants);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/challenges/:id/leaderboard", requireAuth, async (req, res, next) => {
    try {
      const leaderboard = await storage.getLeaderboard(req.params.id);
      res.json(leaderboard);
    } catch (error) {
      next(error);
    }
  });

  // Progress routes
  app.post("/api/progress", requireAuth, upload.single('photo'), async (req, res, next) => {
    try {
      const progressData = {
        ...req.body,
        value: parseInt(req.body.value),
        photoUrl: req.file ? `/uploads/${req.file.filename}` : undefined
      };
      
      const validatedData = insertProgressSchema.parse(progressData);
      const progress = await storage.addProgress(validatedData, req.user!.id);
      
      // Broadcast progress update to challenge participants
      if (validatedData.challengeId) {
        broadcastToChallengeRoom(validatedData.challengeId, {
          type: 'progress_update',
          data: { progress, user: req.user }
        });
      }
      
      res.status(201).json(progress);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/progress/:challengeId", requireAuth, async (req, res, next) => {
    try {
      const progress = await storage.getChallengeProgress(req.params.challengeId, req.user!.id);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  });

  // Friend routes
  app.post("/api/friends/request", requireAuth, async (req, res, next) => {
    try {
      const validatedData = insertFriendshipSchema.parse(req.body);
      const friendship = await storage.sendFriendRequest(validatedData, req.user!.id);
      
      // Create notification for the addressee
      if (validatedData.addresseeId) {
        await storage.createNotification(
          validatedData.addresseeId,
          'friend_request',
          'New Friend Request',
          `${req.user!.displayName} sent you a friend request`,
          { friendshipId: friendship.id }
        );
      }
      
      res.status(201).json(friendship);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/friends/:id/accept", requireAuth, async (req, res, next) => {
    try {
      const friendship = await storage.acceptFriendRequest(req.params.id);
      res.json(friendship);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/friends/:id/decline", requireAuth, async (req, res, next) => {
    try {
      await storage.declineFriendRequest(req.params.id);
      res.sendStatus(204);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/friends", requireAuth, async (req, res, next) => {
    try {
      const friends = await storage.getFriends(req.user!.id);
      res.json(friends);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/friends/requests", requireAuth, async (req, res, next) => {
    try {
      const requests = await storage.getPendingFriendRequests(req.user!.id);
      res.json(requests);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/users/search", requireAuth, async (req, res, next) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: 'Query parameter required' });
      }
      const users = await storage.searchUsers(q);
      res.json(users);
    } catch (error) {
      next(error);
    }
  });

  // Notification routes
  app.get("/api/notifications", requireAuth, async (req, res, next) => {
    try {
      const notifications = await storage.getUserNotifications(req.user!.id);
      res.json(notifications);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/notifications/:id/read", requireAuth, async (req, res, next) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.sendStatus(204);
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'auth' && data.userId) {
          wsConnections.set(data.userId, ws);
        }
        
        if (data.type === 'join_challenge_room' && data.challengeId) {
          // Store challenge room info for this connection
          (ws as any).challengeRooms = (ws as any).challengeRooms || new Set();
          (ws as any).challengeRooms.add(data.challengeId);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Remove connection from all mappings
      for (const [userId, connection] of Array.from(wsConnections.entries())) {
        if (connection === ws) {
          wsConnections.delete(userId);
          break;
        }
      }
    });
  });

  function broadcastToChallengeRoom(challengeId: string, message: any) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN && 
          (client as any).challengeRooms?.has(challengeId)) {
        client.send(JSON.stringify(message));
      }
    });
  }

  return httpServer;
}

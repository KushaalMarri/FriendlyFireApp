import { 
  type User, 
  type InsertUser, 
  type Challenge, 
  type InsertChallenge,
  type ChallengeParticipant,
  type ProgressEntry,
  type InsertProgress,
  type Friendship,
  type InsertFriendship,
  type Notification
} from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  searchUsers(query: string): Promise<User[]>;
  
  // Challenges
  createChallenge(challenge: InsertChallenge, createdBy: string): Promise<Challenge>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  getUserChallenges(userId: string): Promise<Challenge[]>;
  getPublicChallenges(): Promise<Challenge[]>;
  joinChallenge(challengeId: string, userId: string): Promise<ChallengeParticipant>;
  getChallengeParticipants(challengeId: string): Promise<(ChallengeParticipant & { user: User })[]>;
  
  // Progress
  addProgress(progress: InsertProgress, userId: string): Promise<ProgressEntry>;
  getChallengeProgress(challengeId: string, userId: string): Promise<ProgressEntry[]>;
  getLeaderboard(challengeId: string): Promise<(ChallengeParticipant & { user: User })[]>;
  
  // Friends
  sendFriendRequest(friendship: InsertFriendship, requesterId: string): Promise<Friendship>;
  acceptFriendRequest(friendshipId: string): Promise<Friendship>;
  declineFriendRequest(friendshipId: string): Promise<void>;
  getFriends(userId: string): Promise<User[]>;
  getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]>;
  
  // Notifications
  createNotification(userId: string, type: string, title: string, message: string, data?: any): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(notificationId: string): Promise<void>;
  
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private challenges: Map<string, Challenge>;
  private challengeParticipants: Map<string, ChallengeParticipant>;
  private progressEntries: Map<string, ProgressEntry>;
  private friendships: Map<string, Friendship>;
  private notifications: Map<string, Notification>;
  public sessionStore: session.Store;

  constructor() {
    this.users = new Map();
    this.challenges = new Map();
    this.challengeParticipants = new Map();
    this.progressEntries = new Map();
    this.friendships = new Map();
    this.notifications = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      avatarUrl: null,
      totalPoints: 0,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async searchUsers(query: string): Promise<User[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.users.values()).filter(
      user => 
        user.username.toLowerCase().includes(lowerQuery) ||
        user.displayName.toLowerCase().includes(lowerQuery)
    );
  }

  async createChallenge(challenge: InsertChallenge, createdBy: string): Promise<Challenge> {
    const id = randomUUID();
    const newChallenge: Challenge = {
      ...challenge,
      id,
      createdBy,
      createdAt: new Date(),
      targetValue: challenge.targetValue ?? null,
      unit: challenge.unit ?? null,
      isPublic: challenge.isPublic ?? false
    };
    this.challenges.set(id, newChallenge);
    
    // Auto-join creator to challenge
    await this.joinChallenge(id, createdBy);
    
    return newChallenge;
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async getUserChallenges(userId: string): Promise<Challenge[]> {
    const userParticipations = Array.from(this.challengeParticipants.values())
      .filter(p => p.userId === userId);
    
    return userParticipations
      .map(p => this.challenges.get(p.challengeId!))
      .filter(Boolean) as Challenge[];
  }

  async getPublicChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(c => c.isPublic);
  }

  async joinChallenge(challengeId: string, userId: string): Promise<ChallengeParticipant> {
    const id = randomUUID();
    const participant: ChallengeParticipant = {
      id,
      challengeId,
      userId,
      joinedAt: new Date(),
      currentProgress: 0,
      totalPoints: 0
    };
    this.challengeParticipants.set(id, participant);
    return participant;
  }

  async getChallengeParticipants(challengeId: string): Promise<(ChallengeParticipant & { user: User })[]> {
    const participants = Array.from(this.challengeParticipants.values())
      .filter(p => p.challengeId === challengeId);
    
    return participants.map(p => ({
      ...p,
      user: this.users.get(p.userId!)!
    })).filter(p => p.user);
  }

  async addProgress(progress: InsertProgress, userId: string): Promise<ProgressEntry> {
    const id = randomUUID();
    const entry: ProgressEntry = {
      ...progress,
      id,
      userId,
      createdAt: new Date(),
      challengeId: progress.challengeId ?? null,
      photoUrl: progress.photoUrl ?? null,
      notes: progress.notes ?? null
    };
    this.progressEntries.set(id, entry);

    // Update participant progress
    const participant = Array.from(this.challengeParticipants.values())
      .find(p => p.challengeId === progress.challengeId && p.userId === userId);
    
    if (participant) {
      participant.currentProgress = (participant.currentProgress || 0) + progress.value;
      participant.totalPoints = (participant.totalPoints || 0) + progress.value;
      this.challengeParticipants.set(participant.id, participant);
    }

    return entry;
  }

  async getChallengeProgress(challengeId: string, userId: string): Promise<ProgressEntry[]> {
    return Array.from(this.progressEntries.values())
      .filter(p => p.challengeId === challengeId && p.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getLeaderboard(challengeId: string): Promise<(ChallengeParticipant & { user: User })[]> {
    const participants = await this.getChallengeParticipants(challengeId);
    return participants.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
  }

  async sendFriendRequest(friendship: InsertFriendship, requesterId: string): Promise<Friendship> {
    const id = randomUUID();
    const request: Friendship = {
      ...friendship,
      id,
      requesterId,
      addresseeId: friendship.addresseeId ?? null,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.friendships.set(id, request);
    return request;
  }

  async acceptFriendRequest(friendshipId: string): Promise<Friendship> {
    const friendship = this.friendships.get(friendshipId);
    if (!friendship) throw new Error('Friendship not found');
    
    friendship.status = 'accepted';
    friendship.updatedAt = new Date();
    this.friendships.set(friendshipId, friendship);
    return friendship;
  }

  async declineFriendRequest(friendshipId: string): Promise<void> {
    const friendship = this.friendships.get(friendshipId);
    if (!friendship) throw new Error('Friendship not found');
    
    friendship.status = 'declined';
    friendship.updatedAt = new Date();
    this.friendships.set(friendshipId, friendship);
  }

  async getFriends(userId: string): Promise<User[]> {
    const friendships = Array.from(this.friendships.values())
      .filter(f => 
        f.status === 'accepted' && 
        (f.requesterId === userId || f.addresseeId === userId)
      );
    
    const friendIds = friendships.map(f => 
      f.requesterId === userId ? f.addresseeId : f.requesterId
    );
    
    return friendIds
      .map(id => this.users.get(id!))
      .filter(Boolean) as User[];
  }

  async getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]> {
    const requests = Array.from(this.friendships.values())
      .filter(f => f.addresseeId === userId && f.status === 'pending');
    
    return requests.map(r => ({
      ...r,
      requester: this.users.get(r.requesterId!)!
    })).filter(r => r.requester);
  }

  async createNotification(userId: string, type: string, title: string, message: string, data?: any): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      id,
      userId,
      type,
      title,
      message,
      data: data || null,
      isRead: false,
      createdAt: new Date()
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async markNotificationRead(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(notificationId, notification);
    }
  }
}

export const storage = new MemStorage();

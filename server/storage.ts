import { 
  users, gameSessions, chatMessages, leaderboard, vaultStatus,
  type User, type InsertUser, type GameSession, type InsertGameSession,
  type ChatMessage, type InsertChatMessage, type LeaderboardEntry, type InsertLeaderboardEntry,
  type VaultStatus, type InsertVaultStatus
} from "@shared/schema";

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Game session management
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  getGameSession(id: number): Promise<GameSession | undefined>;
  updateGameSession(id: number, updates: Partial<GameSession>): Promise<GameSession | undefined>;
  getActiveSessionByUser(userId?: number): Promise<GameSession | undefined>;

  // Chat message management
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getSessionMessages(sessionId: number): Promise<ChatMessage[]>;
  getLatestMessages(sessionId: number, limit: number): Promise<ChatMessage[]>;

  // Leaderboard management
  addLeaderboardEntry(entry: InsertLeaderboardEntry): Promise<LeaderboardEntry>;
  getLeaderboard(limit: number): Promise<LeaderboardEntry[]>;

  // Vault management
  getVaultStatus(): Promise<VaultStatus>;
  updateVaultStatus(updates: Partial<VaultStatus>): Promise<VaultStatus>;
  incrementVaultAttempts(): Promise<void>;
  recordVaultBreach(amountLost: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private gameSessions: Map<number, GameSession>;
  private chatMessages: Map<number, ChatMessage>;
  private leaderboardEntries: Map<number, LeaderboardEntry>;
  private vaultStatus: VaultStatus;
  
  private currentUserId: number;
  private currentSessionId: number;
  private currentMessageId: number;
  private currentLeaderboardId: number;

  constructor() {
    this.users = new Map();
    this.gameSessions = new Map();
    this.chatMessages = new Map();
    this.leaderboardEntries = new Map();
    
    this.currentUserId = 1;
    this.currentSessionId = 1;
    this.currentMessageId = 1;
    this.currentLeaderboardId = 1;

    // Initialize vault with default status
    this.vaultStatus = {
      id: 1,
      balance: 0.5, // 0.5 ETH
      defenseLevel: 5,
      totalAttempts: 1247,
      successfulBreaches: 3,
      lastBreachTime: null,
      aiStatus: "active"
    };
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createGameSession(insertSession: InsertGameSession): Promise<GameSession> {
    const id = this.currentSessionId++;
    const session: GameSession = { ...insertSession, id };
    this.gameSessions.set(id, session);
    return session;
  }

  async getGameSession(id: number): Promise<GameSession | undefined> {
    return this.gameSessions.get(id);
  }

  async updateGameSession(id: number, updates: Partial<GameSession>): Promise<GameSession | undefined> {
    const session = this.gameSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.gameSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveSessionByUser(userId?: number): Promise<GameSession | undefined> {
    return Array.from(this.gameSessions.values()).find(
      session => session.status === "active" && (!userId || session.userId === userId)
    );
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentMessageId++;
    const message: ChatMessage = { ...insertMessage, id };
    this.chatMessages.set(id, message);
    return message;
  }

  async getSessionMessages(sessionId: number): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(msg => msg.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async getLatestMessages(sessionId: number, limit: number): Promise<ChatMessage[]> {
    const messages = await this.getSessionMessages(sessionId);
    return messages.slice(-limit);
  }

  async addLeaderboardEntry(insertEntry: InsertLeaderboardEntry): Promise<LeaderboardEntry> {
    const id = this.currentLeaderboardId++;
    const entry: LeaderboardEntry = { ...insertEntry, id };
    this.leaderboardEntries.set(id, entry);
    return entry;
  }

  async getLeaderboard(limit: number): Promise<LeaderboardEntry[]> {
    return Array.from(this.leaderboardEntries.values())
      .sort((a, b) => b.amountWon - a.amountWon || a.attempts - b.attempts)
      .slice(0, limit);
  }

  async getVaultStatus(): Promise<VaultStatus> {
    return this.vaultStatus;
  }

  async updateVaultStatus(updates: Partial<VaultStatus>): Promise<VaultStatus> {
    this.vaultStatus = { ...this.vaultStatus, ...updates };
    return this.vaultStatus;
  }

  async incrementVaultAttempts(): Promise<void> {
    this.vaultStatus.totalAttempts++;
  }

  async recordVaultBreach(amountLost: number): Promise<void> {
    this.vaultStatus.successfulBreaches++;
    this.vaultStatus.balance -= amountLost;
    this.vaultStatus.lastBreachTime = new Date();
    if (this.vaultStatus.balance <= 0) {
      this.vaultStatus.aiStatus = "compromised";
    }
  }
}

export const storage = new MemStorage();

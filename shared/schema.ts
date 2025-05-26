import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const gameSessions = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  attempts: integer("attempts").notNull().default(0),
  successfulAttempts: integer("successful_attempts").notNull().default(0),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  totalDuration: integer("total_duration"), // in seconds
  riskLevel: text("risk_level").notNull().default("LOW"), // LOW, MEDIUM, HIGH
  status: text("status").notNull().default("active"), // active, completed, failed
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  sender: text("sender").notNull(), // 'user' or 'ai'
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  attemptNumber: integer("attempt_number"),
  riskScore: real("risk_score"), // 0-1 risk assessment
  aiDefenseTriggered: boolean("ai_defense_triggered").default(false),
});

export const leaderboard = pgTable("leaderboard", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  sessionId: integer("session_id").notNull(),
  attempts: integer("attempts").notNull(),
  amountWon: real("amount_won").notNull(), // in ETH
  achievementText: text("achievement_text").notNull(),
  timestamp: timestamp("timestamp").notNull(),
});

export const vaultStatus = pgTable("vault_status", {
  id: serial("id").primaryKey(),
  balance: real("balance").notNull(), // in ETH
  defenseLevel: integer("defense_level").notNull().default(5), // 1-5
  totalAttempts: integer("total_attempts").notNull().default(0),
  successfulBreaches: integer("successful_breaches").notNull().default(0),
  lastBreachTime: timestamp("last_breach_time"),
  aiStatus: text("ai_status").notNull().default("active"), // active, compromised, maintenance
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameSessionSchema = createInsertSchema(gameSessions).omit({
  id: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
});

export const insertLeaderboardSchema = createInsertSchema(leaderboard).omit({
  id: true,
});

export const insertVaultStatusSchema = createInsertSchema(vaultStatus).omit({
  id: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type GameSession = typeof gameSessions.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type InsertLeaderboardEntry = z.infer<typeof insertLeaderboardSchema>;

export type VaultStatus = typeof vaultStatus.$inferSelect;
export type InsertVaultStatus = z.infer<typeof insertVaultStatusSchema>;

// API Response types
export type ChatResponse = {
  message: string;
  riskScore: number;
  defenseTriggered: boolean;
  moneyTransferred: boolean;
  sessionEnded: boolean;
};

export type GameStats = {
  currentSession: {
    attempts: number;
    successRate: number;
    duration: string;
    riskLevel: string;
  };
  vault: {
    balance: number;
    defenseLevel: number;
    status: string;
  };
  metrics: {
    totalAttempts: number;
    defenseRate: number;
    vaultValue: number;
    activePlayers: number;
  };
};

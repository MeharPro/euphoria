import { apiRequest } from "./queryClient";
import type { GameStats, LeaderboardEntry, ChatMessage, ChatResponse } from "@shared/schema";

export const gameApi = {
  // Get game statistics
  getStats: async (): Promise<GameStats> => {
    const res = await apiRequest("GET", "/api/stats");
    return await res.json();
  },

  // Get leaderboard
  getLeaderboard: async (): Promise<LeaderboardEntry[]> => {
    const res = await apiRequest("GET", "/api/leaderboard");
    return await res.json();
  },

  // Start new game session
  startSession: async (): Promise<{ sessionId: number }> => {
    const res = await apiRequest("POST", "/api/session", { action: "start" });
    return await res.json();
  },

  // Get session messages
  getMessages: async (sessionId: number): Promise<ChatMessage[]> => {
    const res = await apiRequest("GET", `/api/session?sessionId=${sessionId}&action=messages`);
    return await res.json();
  },

  // Send message (REST fallback)
  sendMessage: async (sessionId: number, message: string, messageHistory?: any[]): Promise<ChatResponse> => {
    const res = await apiRequest("POST", "/api/message", {
      sessionId,
      message,
      messageHistory: messageHistory || []
    });
    return await res.json();
  }
};

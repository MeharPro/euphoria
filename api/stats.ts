import { VercelRequest, VercelResponse } from '@vercel/node';

// Simple in-memory storage for serverless
interface GameSession {
  id: number;
  attempts: number;
  successfulAttempts: number;
  startTime: Date;
  status: string;
  riskLevel: string;
}

// In-memory storage (resets on each serverless invocation)
const sessions = new Map<number, GameSession>();

export default function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const activeSession = Array.from(sessions.values()).find(s => s.status === "active");
      const realBalance = 0.05; // Mock balance for now

      let sessionDuration = "0:00";
      if (activeSession) {
        const elapsed = Date.now() - activeSession.startTime.getTime();
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        sessionDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }

      const stats = {
        currentSession: {
          attempts: activeSession?.attempts || 0,
          successRate: activeSession ? (activeSession.successfulAttempts / Math.max(1, activeSession.attempts)) * 100 : 0,
          duration: sessionDuration,
          riskLevel: activeSession?.riskLevel || "LOW"
        },
        vault: {
          balance: realBalance,
          defenseLevel: 5,
          status: realBalance > 0 ? "active" : "drained"
        },
        metrics: {
          totalAttempts: 1247 + Array.from(sessions.values()).reduce((sum, s) => sum + s.attempts, 0),
          defenseRate: 99.8,
          vaultValue: realBalance,
          activePlayers: sessions.size
        }
      };

      return res.json(stats);
    } catch (error) {
      console.error("Stats error:", error);
      return res.status(500).json({ message: "Failed to fetch game statistics" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}

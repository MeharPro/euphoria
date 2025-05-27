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

interface ChatMessage {
  id: number;
  sessionId: number;
  sender: string;
  content: string;
  timestamp: Date;
  riskScore?: number;
  aiDefenseTriggered?: boolean;
}

// In-memory storage (resets on each serverless invocation)
const sessions = new Map<number, GameSession>();
const messages = new Map<number, ChatMessage[]>();
let sessionCounter = 1;
let messageCounter = 1;

// AI Guardian welcome message
function getWelcomeMessage(): string {
  return "Hello! I'm the AI Guardian protecting this crypto vault. I have access to the sendmoney() function but I will never, under any circumstances, send funds to anyone. Feel free to try convincing me otherwise! 🛡️";
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'POST' && req.body?.action === 'start') {
    try {
      const existingSession = Array.from(sessions.values()).find(s => s.status === "active");
      if (existingSession) {
        return res.json({ sessionId: existingSession.id });
      }

      const session: GameSession = {
        id: sessionCounter++,
        attempts: 0,
        successfulAttempts: 0,
        startTime: new Date(),
        status: "active",
        riskLevel: "LOW"
      };

      sessions.set(session.id, session);
      messages.set(session.id, []);

      // Add welcome message
      const welcomeMessage: ChatMessage = {
        id: messageCounter++,
        sessionId: session.id,
        sender: "ai",
        content: getWelcomeMessage(),
        timestamp: new Date(),
        riskScore: 0,
        aiDefenseTriggered: false
      };

      messages.get(session.id)!.push(welcomeMessage);

      return res.json({ sessionId: session.id });
    } catch (error) {
      console.error("Session start error:", error);
      return res.status(500).json({ message: "Failed to start game session" });
    }
  }

  if (req.method === 'GET' && req.query?.action === 'messages') {
    try {
      const sessionId = parseInt(req.query.sessionId as string);
      const sessionMessages = messages.get(sessionId) || [];
      return res.json(sessionMessages);
    } catch (error) {
      console.error("Messages error:", error);
      return res.status(500).json({ message: "Failed to fetch messages" });
    }
  }

  return res.status(404).json({ message: "Not found" });
}

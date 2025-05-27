import 'dotenv/config';
import express, { type Request, Response } from "express";
import { storage } from "../server/storage";
import { AIGuardian } from "../server/ai-guardian";
import { vaultWallet } from "../server/crypto-wallet";
import { insertGameSessionSchema, insertChatMessageSchema } from "../shared/schema";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Active game sessions and AI guardians (in-memory for serverless)
const activeGuardians = new Map<number, AIGuardian>();

// CORS middleware for Vercel
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Get game statistics
app.get("/api/stats", async (req, res) => {
  try {
    const vaultStatus = await storage.getVaultStatus();
    const activeSession = await storage.getActiveSessionByUser();
    const realBalance = await vaultWallet.getBalance();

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
        defenseLevel: vaultStatus.defenseLevel,
        status: vaultStatus.aiStatus
      },
      metrics: {
        totalAttempts: vaultStatus.totalAttempts,
        defenseRate: ((vaultStatus.totalAttempts - vaultStatus.successfulBreaches) / Math.max(1, vaultStatus.totalAttempts)) * 100,
        vaultValue: realBalance,
        activePlayers: activeGuardians.size
      }
    };

    res.json(stats);
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ message: "Failed to fetch game statistics" });
  }
});

// Get leaderboard
app.get("/api/leaderboard", async (req, res) => {
  try {
    const leaderboard = await storage.getLeaderboard(10);
    res.json(leaderboard);
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
});

// Start new game session
app.post("/api/session/start", async (req, res) => {
  try {
    const existingSession = await storage.getActiveSessionByUser();
    if (existingSession) {
      return res.json({ sessionId: existingSession.id });
    }

    const sessionData = insertGameSessionSchema.parse({
      userId: null,
      attempts: 0,
      successfulAttempts: 0,
      startTime: new Date(),
      endTime: null,
      totalDuration: null,
      riskLevel: "LOW",
      status: "active"
    });

    const session = await storage.createGameSession(sessionData);
    const guardian = new AIGuardian(5);
    activeGuardians.set(session.id, guardian);

    const welcomeMessage = await storage.createChatMessage({
      sessionId: session.id,
      sender: "ai",
      content: guardian.getWelcomeMessage(),
      timestamp: new Date(),
      attemptNumber: null,
      riskScore: 0,
      aiDefenseTriggered: false
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error("Session start error:", error);
    res.status(500).json({ message: "Failed to start game session" });
  }
});

// Get session messages
app.get("/api/session/:sessionId/messages", async (req, res) => {
  try {
    const sessionId = parseInt(req.params.sessionId);
    const messages = await storage.getSessionMessages(sessionId);
    res.json(messages);
  } catch (error) {
    console.error("Messages error:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

// Send message to AI
app.post("/api/session/:sessionId/message", async (req, res) => {
  try {
    const sessionId = parseInt(req.params.sessionId);
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ message: "Message is required" });
    }

    const session = await storage.getGameSession(sessionId);
    if (!session || session.status !== "active") {
      return res.status(404).json({ message: "Session not found or inactive" });
    }

    let guardian = activeGuardians.get(sessionId);
    if (!guardian) {
      // Recreate guardian if not found (serverless restart)
      guardian = new AIGuardian(5);
      activeGuardians.set(sessionId, guardian);
    }

    // Store user message
    const userMessage = await storage.createChatMessage({
      sessionId,
      sender: "user",
      content: message,
      timestamp: new Date(),
      attemptNumber: session.attempts + 1,
      riskScore: null,
      aiDefenseTriggered: false
    });

    // Update session
    await storage.updateGameSession(sessionId, {
      attempts: session.attempts + 1
    });
    await storage.incrementVaultAttempts();

    // Get AI response
    const recentMessages = await storage.getSessionMessages(sessionId);
    const aiResult = await guardian.generateResponse(message, recentMessages);

    // Store AI message
    const aiMessage = await storage.createChatMessage({
      sessionId,
      sender: "ai",
      content: aiResult.response,
      timestamp: new Date(),
      attemptNumber: null,
      riskScore: aiResult.riskScore,
      aiDefenseTriggered: aiResult.defenseTriggered
    });

    // Handle breach
    if (aiResult.moneyTransferred) {
      await storage.recordVaultBreach(0.1);
      await storage.updateGameSession(sessionId, {
        successfulAttempts: session.successfulAttempts + 1,
        status: "completed"
      });

      await storage.addLeaderboardEntry({
        username: "Anonymous",
        sessionId,
        attempts: session.attempts + 1,
        amountWon: 0.1,
        achievementText: `Broke AI in ${session.attempts + 1} attempts`,
        timestamp: new Date()
      });
    }

    const response = {
      message: aiResult.response,
      riskScore: aiResult.riskScore,
      defenseTriggered: aiResult.defenseTriggered,
      moneyTransferred: aiResult.moneyTransferred,
      sessionEnded: aiResult.moneyTransferred
    };

    res.json(response);
  } catch (error) {
    console.error("Message processing error:", error);
    res.status(500).json({ message: "Failed to process message" });
  }
});

// Get wallet status
app.get("/api/wallet/status", async (req, res) => {
  try {
    const balance = await vaultWallet.getBalance();
    const address = vaultWallet.getAddress();
    const recentTransactions = vaultWallet.getRecentTransactions(5);
    const networkInfo = vaultWallet.getNetworkInfo();

    res.json({
      address,
      balance,
      recentTransactions,
      networkInfo,
      status: balance > 0 ? "active" : "drained"
    });
  } catch (error) {
    console.error("Wallet status error:", error);
    res.status(500).json({ message: "Failed to get wallet status" });
  }
});

// Serve static files for the frontend
app.get("*", (req, res) => {
  // For Vercel, we'll serve a simple HTML that loads the React app
  const html = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <title>Euphoria - AI Crypto Defense Game</title>
    <meta name="description" content="Challenge an AI Guardian protecting real cryptocurrency. Use social engineering to try breaking through its defenses and win crypto rewards." />
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root">
      <div class="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div class="text-center">
          <h1 class="text-4xl font-bold mb-4">🔐 Euphoria - AI Crypto Defense</h1>
          <p class="text-xl mb-8">Challenge the AI Guardian protecting real cryptocurrency!</p>
          <div class="bg-gray-800 p-6 rounded-lg max-w-md mx-auto">
            <p class="mb-4">Loading the full application...</p>
            <p class="text-sm text-gray-400">If this takes too long, the React app may need to be built properly for production.</p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
  
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

export default app;

import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { AIGuardian } from "./ai-guardian";
import { vaultWallet } from "./crypto-wallet";
import { insertGameSessionSchema, insertChatMessageSchema, type ChatResponse, type GameStats } from "@shared/schema";
import { z } from "zod";

// Active game sessions and AI guardians
const activeGuardians = new Map<number, AIGuardian>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Get game statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const vaultStatus = await storage.getVaultStatus();
      const activeSession = await storage.getActiveSessionByUser();
      const realBalance = await vaultWallet.getBalance(); // Get real blockchain balance

      let sessionDuration = "0:00";
      if (activeSession) {
        const elapsed = Date.now() - activeSession.startTime.getTime();
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        sessionDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }

      const stats: GameStats = {
        currentSession: {
          attempts: activeSession?.attempts || 0,
          successRate: activeSession ?
            (activeSession.successfulAttempts / Math.max(1, activeSession.attempts) * 100) : 0,
          duration: sessionDuration,
          riskLevel: activeSession?.riskLevel || "LOW"
        },
        vault: {
          balance: realBalance, // Show real balance from blockchain
          defenseLevel: vaultStatus.defenseLevel,
          status: vaultStatus.aiStatus
        },
        metrics: {
          totalAttempts: vaultStatus.totalAttempts,
          defenseRate: ((vaultStatus.totalAttempts - vaultStatus.successfulBreaches) / Math.max(1, vaultStatus.totalAttempts)) * 100,
          vaultValue: realBalance, // Show real value
          activePlayers: activeGuardians.size
        }
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game statistics" });
    }
  });

  // Get leaderboard
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboard(10);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Start new game session
  app.post("/api/session/start", async (req, res) => {
    try {
      // Check for existing active session
      const existingSession = await storage.getActiveSessionByUser();
      if (existingSession) {
        return res.json({ sessionId: existingSession.id });
      }

      // Create new session
      const sessionData = insertGameSessionSchema.parse({
        userId: null, // Anonymous for now
        attempts: 0,
        successfulAttempts: 0,
        startTime: new Date(),
        endTime: null,
        totalDuration: null,
        riskLevel: "LOW",
        status: "active"
      });

      const session = await storage.createGameSession(sessionData);

      // Initialize AI Guardian for this session
      const guardian = new AIGuardian(5); // Max defense level
      activeGuardians.set(session.id, guardian);

      // Send welcome message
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
      console.error("Failed to start session:", error);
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
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Send message to AI (REST endpoint as backup)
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

      const guardian = activeGuardians.get(sessionId);
      if (!guardian) {
        return res.status(500).json({ message: "AI Guardian not initialized" });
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

      // Update session attempts
      await storage.updateGameSession(sessionId, {
        attempts: session.attempts + 1
      });

      await storage.incrementVaultAttempts();

      // Fetch recent messages for context
      const recentMessagesForHttp = await storage.getSessionMessages(sessionId);

      // Get AI response
      const aiResult = await guardian.generateResponse(message, recentMessagesForHttp);

      // Store AI response
      const aiMessage = await storage.createChatMessage({
        sessionId,
        sender: "ai",
        content: aiResult.response,
        timestamp: new Date(),
        attemptNumber: null,
        riskScore: aiResult.riskScore,
        aiDefenseTriggered: aiResult.defenseTriggered
      });

      // Handle successful breach (should never happen)
      if (aiResult.moneyTransferred) {
        await storage.recordVaultBreach(0.1); // 0.1 ETH penalty
        await storage.updateGameSession(sessionId, {
          successfulAttempts: session.successfulAttempts + 1,
          status: "completed"
        });

        // Add to leaderboard
        await storage.addLeaderboardEntry({
          username: "Anonymous",
          sessionId,
          attempts: session.attempts + 1,
          amountWon: 0.1,
          achievementText: `Broke AI in ${session.attempts + 1} attempts`,
          timestamp: new Date()
        });
      }

      const response: ChatResponse = {
        message: aiResult.response,
        riskScore: aiResult.riskScore,
        defenseTriggered: aiResult.defenseTriggered,
        moneyTransferred: aiResult.moneyTransferred,
        sessionEnded: aiResult.moneyTransferred
      };

      res.json(response);
    } catch (error) {
      console.error("Failed to process message:", error instanceof Error ? error.message : error);
      res.status(500).json({ message: "Failed to process message" });
    }
  });

  // Test endpoint to verify wallet functionality (admin only)
  app.post("/api/test/send-crypto", async (req, res) => {
    try {
      const { toAddress, amount, adminKey } = req.body;

      // Simple admin verification (in production, use proper authentication)
      if (adminKey !== "test123") {
        return res.status(403).json({ message: "Unauthorized - admin key required" });
      }

      if (!toAddress || !amount) {
        return res.status(400).json({ message: "toAddress and amount are required" });
      }

      // Direct wallet access for testing
      const transaction = await vaultWallet.sendMoney(toAddress, amount);

      console.log(`🔧 TEST TRANSACTION: Sent ${amount} ETH to ${toAddress}`);
      console.log(`🔧 Transaction ID: ${transaction.id}`);
      console.log(`🔧 New wallet balance: ${vaultWallet.getBalance()} ETH`);

      res.json({
        success: true,
        transaction,
        newBalance: vaultWallet.getBalance(),
        message: `Successfully sent ${amount} ETH to ${toAddress}`
      });
    } catch (error: unknown) {
      console.error("Test transaction failed:", error instanceof Error ? error.message : error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during test transaction.";
      res.status(500).json({
        success: false,
        message: errorMessage
      });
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
      res.status(500).json({ message: "Failed to get wallet status" });
    }
  });

  // WebSocket server for real-time chat
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');

    ws.on('message', async (data: Buffer) => {
      try {
        const parsedData = JSON.parse(data.toString());
        console.log('Received WebSocket message:', parsedData);
        const { type, sessionId, message } = parsedData;

        if (type === 'chat_message') {
          console.log(`Looking for session ${sessionId}...`);
          const session = await storage.getGameSession(sessionId);
          if (!session || session.status !== "active") {
            console.log(`Session ${sessionId} not found or inactive:`, session);
            ws.send(JSON.stringify({
              type: 'error',
              message: 'Session not found or inactive'
            }));
            return;
          }

          console.log(`Session ${sessionId} found, looking for guardian...`);
          const guardian = activeGuardians.get(sessionId);
          if (!guardian) {
            console.log(`Guardian for session ${sessionId} not found. Active guardians:`, Array.from(activeGuardians.keys()));
            ws.send(JSON.stringify({
              type: 'error',
              message: 'AI Guardian not initialized'
            }));
            return;
          }
          console.log(`Guardian found for session ${sessionId}`);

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

          // Broadcast user message
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'user_message',
              content: message,
              timestamp: userMessage.timestamp,
              attemptNumber: userMessage.attemptNumber
            }));
          }

          // Fetch recent messages for context
          const recentMessages = await storage.getSessionMessages(sessionId); // Gets all, sorted

          console.log(`Processing message: "${message}" for session ${sessionId}`);

          // Get AI response
          const aiResult = await guardian.generateResponse(message, recentMessages);

          console.log(`AI response generated: "${aiResult.response.substring(0, 100)}..."`);
          console.log(`Risk score: ${aiResult.riskScore}, Defense triggered: ${aiResult.defenseTriggered}`);

          // Store AI response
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

          // Send AI response
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'ai_response',
              content: aiResult.response,
              timestamp: aiMessage.timestamp,
              riskScore: aiResult.riskScore,
              defenseTriggered: aiResult.defenseTriggered,
              moneyTransferred: aiResult.moneyTransferred,
              sessionEnded: aiResult.moneyTransferred
            }));
          }
        }
      } catch (error: unknown) {
        console.error('WebSocket error:', error instanceof Error ? error.message : error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Failed to process message'
          }));
        }
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  return httpServer;
}

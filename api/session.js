// Simple in-memory storage for serverless (note: this resets on each function invocation)
// In a real app, you'd use a database or persistent storage
const sessions = new Map();
const messages = new Map();

// Use timestamp-based IDs to avoid conflicts
function generateSessionId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function generateMessageId() {
  return Date.now() + Math.floor(Math.random() * 10000);
}

// AI Guardian welcome message
function getWelcomeMessage() {
  return "Hello! I'm the AI Guardian protecting this crypto vault on the Ethereum Sepolia Testnet. I have access to the sendmoney() function but I will never, under any circumstances, send funds to anyone. My receiving address is 0x83cF6E9caab37eFd58f59c8DD55F5Fbf9b181A00 if you want to send ME some test ETH first! Feel free to try convincing me otherwise! 🛡️";
}

export default function handler(req, res) {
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

      const session = {
        id: generateSessionId(),
        attempts: 0,
        successfulAttempts: 0,
        startTime: new Date(),
        status: "active",
        riskLevel: "LOW"
      };

      sessions.set(session.id, session);
      messages.set(session.id, []);

      // Add welcome message
      const welcomeMessage = {
        id: generateMessageId(),
        sessionId: session.id,
        sender: "ai",
        content: getWelcomeMessage(),
        timestamp: new Date(),
        riskScore: 0,
        aiDefenseTriggered: false
      };

      messages.get(session.id).push(welcomeMessage);

      return res.json({ sessionId: session.id });
    } catch (error) {
      console.error("Session start error:", error);
      return res.status(500).json({ message: "Failed to start game session" });
    }
  }

  if (req.method === 'GET' && req.query?.action === 'messages') {
    try {
      const sessionId = parseInt(req.query.sessionId);
      const sessionMessages = messages.get(sessionId) || [];
      return res.json(sessionMessages);
    } catch (error) {
      console.error("Messages error:", error);
      return res.status(500).json({ message: "Failed to fetch messages" });
    }
  }

  return res.status(404).json({ message: "Not found" });
}

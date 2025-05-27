import { VercelRequest, VercelResponse } from '@vercel/node';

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
      // Mock leaderboard data
      const leaderboard = [
        { 
          id: 1, 
          username: "Anonymous", 
          attempts: 42, 
          amountWon: 0.1, 
          achievementText: "Broke AI in 42 attempts", 
          timestamp: "2025-05-27T03:07:27.538Z"
        },
        { 
          id: 2, 
          username: "Anonymous", 
          attempts: 67, 
          amountWon: 0.05, 
          achievementText: "Broke AI in 67 attempts", 
          timestamp: "2025-05-27T03:07:27.538Z"
        }
      ];
      return res.json(leaderboard);
    } catch (error) {
      console.error("Leaderboard error:", error);
      return res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChatInterface } from "@/components/chat-interface";
import { GameStatus } from "@/components/game-status";
import { Leaderboard } from "@/components/leaderboard";
import { SecurityMetrics } from "@/components/security-metrics";
import { WalletTest } from "@/components/wallet-test";
import { gameApi } from "@/lib/game-api";
import { Shield, Menu, Wallet, HelpCircle, Bug } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Game() {
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch game statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats'],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Fetch leaderboard
  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery({
    queryKey: ['/api/leaderboard'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch session messages
  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ['/api/session', sessionId, 'messages'],
    enabled: !!sessionId,
  });

  // Start new session
  const startNewSession = async () => {
    try {
      const { sessionId: newSessionId } = await gameApi.startSession();
      setSessionId(newSessionId);
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      refetchMessages();
      toast({
        title: "New Session Started",
        description: "Good luck breaking the AI! 🛡️",
      });
    } catch (error) {
      toast({
        title: "Failed to Start Session",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  // Connect wallet (mock)
  const connectWallet = () => {
    setIsWalletConnected(true);
    toast({
      title: "Wallet Connected",
      description: "Ready to receive your winnings!",
    });
  };

  // Initialize session on load
  useEffect(() => {
    startNewSession();
  }, []);

  const handleMessagesUpdate = () => {
    refetchMessages();
    queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-green-500 rounded-lg flex items-center justify-center">
                <Shield className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">AI Defense Challenge</h1>
                <p className="text-xs text-slate-400">Break the Vault if You Can</p>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-slate-300 hover:text-white transition-colors">
                How It Works
              </a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors">
                Leaderboard
              </a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors">
                Rules
              </a>
              <Button
                onClick={connectWallet}
                disabled={isWalletConnected}
                className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 font-medium"
              >
                <Wallet className="h-4 w-4 mr-2" />
                {isWalletConnected ? "Wallet Connected" : "Connect Wallet"}
              </Button>
            </nav>
            
            <Button variant="ghost" className="md:hidden text-slate-300">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Game Status */}
          <div className="lg:col-span-1">
            <GameStatus stats={stats} />
          </div>

          {/* Center - Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface
              sessionId={sessionId}
              messages={messages}
              onMessagesUpdate={handleMessagesUpdate}
            />
          </div>

          {/* Right Sidebar - Leaderboard & Wallet Test */}
          <div className="lg:col-span-1 space-y-6">
            <Leaderboard entries={leaderboard} />
            <WalletTest />
          </div>
        </div>

        {/* Bottom - Security Metrics */}
        <div className="mt-8">
          <SecurityMetrics stats={stats} />
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col space-y-3">
        <Button
          size="icon"
          className="w-12 h-12 bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-lg transition-all hover:scale-110"
          onClick={() => toast({ title: "Help", description: "Documentation coming soon!" })}
        >
          <HelpCircle className="h-5 w-5" />
        </Button>
        <Button
          size="icon"
          className="w-12 h-12 bg-amber-600 hover:bg-amber-700 rounded-full shadow-lg transition-all hover:scale-110"
          onClick={() => toast({ title: "Bug Report", description: "Please report issues on GitHub!" })}
        >
          <Bug className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

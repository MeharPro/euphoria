import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChatInterface } from "@/components/chat-interface";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { HowItWorksDialog, LeaderboardDialog, RulesDialog } from "@/components/info-dialogs";
import { GameStatus } from "@/components/game-status";
import { Leaderboard } from "@/components/leaderboard";
import { SecurityMetrics } from "@/components/security-metrics";
import { WalletTest } from "@/components/wallet-test";
import { gameApi } from "@/lib/game-api";
import { Shield, Menu, HelpCircle, Bug } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Game() {
  const [sessionId, setSessionId] = useState<number | null>(() => {
    // Try to restore session from localStorage
    const saved = localStorage.getItem('crypto-challenge-session');
    return saved ? parseInt(saved) : null;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Save session to localStorage whenever it changes
  useEffect(() => {
    if (sessionId) {
      localStorage.setItem('crypto-challenge-session', sessionId.toString());
    }
  }, [sessionId]);

  // Fetch game statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: gameApi.getStats,
    refetchInterval: false, // DISABLED - no auto refresh
    staleTime: 60000, // Consider fresh for 1 minute
  });
  
  // Convert undefined to null for component props
  const safeStats = stats === undefined ? null : stats;

  // Fetch leaderboard
  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: gameApi.getLeaderboard,
    refetchInterval: false, // DISABLED - no auto refresh
    staleTime: 300000, // Consider fresh for 5 minutes
  });

  // Local message state for real-time updates
  const [localMessages, setLocalMessages] = useState<any[]>([]);

  // Fetch session messages only when session changes
  const { data: serverMessages = [], refetch: refetchMessages } = useQuery({
    queryKey: ['session-messages', sessionId],
    queryFn: () => sessionId ? gameApi.getMessages(sessionId) : Promise.resolve([]),
    enabled: !!sessionId,
    staleTime: 60000, // Consider data fresh for 1 minute
    refetchInterval: false, // DISABLED - no auto refresh
    refetchOnWindowFocus: false, // DISABLED - no refetch on focus
  });

  // Sync server messages with local state (prevent duplicates)
  useEffect(() => {
    if (serverMessages.length > 0) {
      // Only update if server has more messages than local state
      // This prevents overwriting optimistic updates with older server data
      if (serverMessages.length > localMessages.length) {
        setLocalMessages(serverMessages);
      }
    }
  }, [serverMessages, localMessages.length]);

  // Start new session
  const startNewSession = async () => {
    try {
      const { sessionId: newSessionId } = await gameApi.startSession();
      setSessionId(newSessionId);
      queryClient.invalidateQueries({ queryKey: ['stats'] });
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



  // Initialize session on load only if no session exists
  useEffect(() => {
    if (!sessionId) {
      startNewSession();
    }
  }, []);

  const handleMessagesUpdate = () => {
    // Only refetch if really needed - use sparingly
    refetchMessages();
    // Don't invalidate stats on every message - too expensive
    // queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
  };

  // Add message optimistically for instant UI updates (with deduplication)
  const addMessageOptimistically = (message: any) => {
    setLocalMessages(prev => {
      // Check if message already exists (by content and timestamp)
      const exists = prev.some(m =>
        m.content === message.content &&
        m.sender === message.sender &&
        Math.abs(new Date(m.timestamp).getTime() - new Date(message.timestamp).getTime()) < 5000 // Within 5 seconds
      );

      if (exists) {
        console.log('Duplicate message prevented:', message.content.substring(0, 50));
        return prev; // Don't add duplicate
      }

      return [...prev, message];
    });
  };

  // Clear session and start fresh
  const clearSession = () => {
    localStorage.removeItem('crypto-challenge-session');
    setSessionId(null);
    setLocalMessages([]);
    startNewSession();
  };

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // If fullscreen, render only the chat
  if (isFullscreen) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <ChatInterface
          sessionId={sessionId}
          messages={localMessages}
          onMessagesUpdate={handleMessagesUpdate}
          onAddMessage={addMessageOptimistically}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>
    );
  }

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
                <h1 className="text-xl font-bold text-white">Euphoria</h1>
                <p className="text-xs text-slate-400">Break the AI Vault if You Can</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-6">
              <Button
                onClick={clearSession}
                variant="outline"
                size="sm"
                className="text-slate-300 border-slate-600 hover:bg-slate-800"
              >
                New Chat
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="link" className="text-slate-300 hover:text-white">
                    How It Works
                  </Button>
                </DialogTrigger>
                <HowItWorksDialog />
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="link" className="text-slate-300 hover:text-white">
                    Leaderboard
                  </Button>
                </DialogTrigger>
                <LeaderboardDialog />
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="link" className="text-slate-300 hover:text-white">
                    Rules
                  </Button>
                </DialogTrigger>
                <RulesDialog />
              </Dialog>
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
            <GameStatus stats={safeStats} />
          </div>

          {/* Center - Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface
              sessionId={sessionId}
              messages={localMessages}
              onMessagesUpdate={handleMessagesUpdate}
              onAddMessage={addMessageOptimistically}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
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
          <SecurityMetrics stats={safeStats} />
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

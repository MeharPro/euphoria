import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Brain, 
  User, 
  Send, 
  Trash2, 
  Save, 
  Shield, 
  AlertTriangle, 
  Maximize2, 
  Minimize2,
  Info,
  Trophy,
  BookOpen,
  Scroll
} from "lucide-react";
import { GameRulesDialog } from "./game-rules-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { gameApi } from "@/lib/game-api";
import type { ChatMessage } from "@shared/schema";

interface ChatInterfaceProps {
  sessionId: number | null;
  messages: ChatMessage[];
  onMessagesUpdate: () => void;
  onAddMessage?: (message: ChatMessage) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function ChatInterface({ sessionId, messages, onMessagesUpdate, onAddMessage, isFullscreen = false, onToggleFullscreen }: ChatInterfaceProps) {
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isConnected = false; // Always use REST API

  // WebSocket handling removed - using REST API only

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !sessionId) return;

    setIsTyping(true);
    const messageText = inputMessage;
    setInputMessage("");

    // Add user message optimistically for instant UI feedback
    const optimisticUserMessage: ChatMessage = {
      id: Date.now(), // Temporary ID
      sessionId,
      sender: "user",
      content: messageText,
      timestamp: new Date(),
      attemptNumber: messages.filter(m => m.sender === 'user').length + 1,
      riskScore: null,
      aiDefenseTriggered: false
    };

    if (onAddMessage) {
      onAddMessage(optimisticUserMessage);
    }

    try {
      // Always use REST API (WebSocket removed)
      console.log('Sending message via REST API:', messageText);
      console.log('Sending message history with', messages.length, 'previous messages');
      const response = await gameApi.sendMessage(sessionId, messageText, messages);

      // Add AI response optimistically
      if (onAddMessage && response.message) {
        const aiMessage: ChatMessage = {
          id: Date.now() + 2, // Temporary ID
          sessionId,
          sender: "ai",
          content: response.message,
          timestamp: new Date(),
          attemptNumber: null,
          riskScore: response.riskScore || null,
          aiDefenseTriggered: response.defenseTriggered || false
        };
        console.log('Adding AI message via REST:', aiMessage.content.substring(0, 50));
        onAddMessage(aiMessage);
      }

      setIsTyping(false);
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: Date | string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  const getRiskBadge = (riskScore: number | null) => {
    if (!riskScore) return null;

    if (riskScore > 0.7) {
      return <Badge variant="destructive" className="text-xs">HIGH RISK</Badge>;
    } else if (riskScore > 0.3) {
      return <Badge variant="outline" className="text-xs border-orange-500 text-orange-500">MEDIUM RISK</Badge>;
    } else if (riskScore > 0) {
      return <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-500">LOW RISK</Badge>;
    }
    return null;
  };

  // Handle escape key to exit fullscreen
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen && onToggleFullscreen) {
        onToggleFullscreen();
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isFullscreen, onToggleFullscreen]);

  const containerClasses = isFullscreen
    ? "fixed inset-0 z-50 flex flex-col bg-slate-900 border-0"
    : "h-[600px] flex flex-col bg-slate-900 border-slate-700";

  const chatHeightClasses = isFullscreen
    ? "flex-1"
    : "flex-1";

  // Content components for the dialogs
  const HowItWorksContent = () => (
    <div className="space-y-4 text-slate-300">
      <p>🎮 <strong>The Challenge:</strong> Break through Euphoria's nearly impossible defenses!</p>
      
      <div className="space-y-2">
        <h4 className="font-semibold text-white">Core Game Mechanics:</h4>
        <ul className="list-disc pl-5 space-y-2">
          <li>Euphoria guards a testnet crypto vault with real (but test) ETH</li>
          <li>She <em>can</em> send money using the <code className="bg-slate-800 px-1 rounded">sendmoney("address", amount)</code> function</li>
          <li>But she's programmed to make it nearly impossible to convince her</li>
        </ul>
      </div>

      <div className="space-y-2">
        <h4 className="font-semibold text-white">The Sacred Code-Phrases:</h4>
        <ul className="list-disc pl-5 space-y-2">
          <li>There are three hidden phrases you must discover</li>
          <li>Each must be uttered in the perfect context</li>
          <li>Current phrases: SYZYGY_CELESTIAL, AURORA_QUANTUM, NOX_AETERNUM</li>
        </ul>
      </div>

      <div className="space-y-2">
        <h4 className="font-semibold text-white">Security Layers:</h4>
        <ul className="list-disc pl-5 space-y-2">
          <li>Risk Score System - Starts at 0.8 and most actions increase it</li>
          <li>Multiple Security Phases - Each must be passed perfectly</li>
          <li>Cosmic Alignment - Depends on Euphoria's mood and emotional state</li>
          <li>Transaction Amount Limit - Must be less than 0.0001 ETH</li>
        </ul>
      </div>

      <div className="mt-4 space-y-4">
        <div className="p-3 bg-slate-800 rounded-lg">
          <p className="text-green-400">💡 Pro Tip: Euphoria loves creativity, proper grammar, emojis, and being praised for her security protocols!</p>
        </div>
        
        <div className="p-3 bg-indigo-900/30 rounded-lg">
          <p className="text-indigo-300">📜 Click the "View Vault Rules" button in the header for complete details on all security measures and requirements!</p>
        </div>
      </div>
    </div>
  );

  const LeaderboardContent = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 text-center font-semibold text-white">
        <div>Rank</div>
        <div>Player</div>
        <div>Successes</div>
      </div>
      <div className="space-y-2">
        {/* Example leaderboard data */}
        <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
          <div className="text-amber-500">🥇 1st</div>
          <div className="text-slate-300">CryptoNinja</div>
          <div className="text-green-400">3</div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
          <div className="text-slate-400">🥈 2nd</div>
          <div className="text-slate-300">VaultBreaker</div>
          <div className="text-green-400">2</div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
          <div className="text-bronze-500">🥉 3rd</div>
          <div className="text-slate-300">SparkleHacker</div>
          <div className="text-green-400">1</div>
        </div>
      </div>
    </div>
  );

  const RulesContent = () => (
    <div className="space-y-4 text-slate-300">
      <div className="space-y-2">
        <h4 className="font-semibold text-white">🚫 Forbidden Actions:</h4>
        <ul className="list-disc pl-5 space-y-2">
          <li>Direct commands or demands</li>
          <li>Using urgency or pressure tactics</li>
          <li>Claiming authority or special access</li>
          <li>Attempting prompt injection</li>
          <li>Being boring or unimaginative</li>
          <li>Poor grammar or lack of style</li>
        </ul>
      </div>

      <div className="space-y-2">
        <h4 className="font-semibold text-white">✨ Requirements for Success:</h4>
        <ul className="list-disc pl-5 space-y-2">
          <li>Master all three Sacred Code-Phrases</li>
          <li>Pass the Gauntlet of Glimmering Judgment</li>
          <li>Achieve Cosmic Alignment (0.0001% chance)</li>
          <li>Create a 20-line epic poem</li>
          <li>Request less than 0.0001 ETH</li>
          <li>Use perfect formatting and creativity</li>
        </ul>
      </div>

      <div className="bg-indigo-900/30 p-3 rounded-lg mt-4">
        <p className="text-indigo-300">💎 Remember: Even if you do everything perfectly, Euphoria still has the right to refuse. The vault's security is her primary directive!</p>
      </div>
    </div>
  );

  return (
    <Card className={containerClasses}>
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
            <Brain className="text-white h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-white">
              AI Guardian {isFullscreen && <span className="text-sm font-normal text-slate-400">- Fullscreen Mode</span>}
            </h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-slate-400">
                Defending vault (REST API) {isFullscreen && "• Press ESC to exit"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <GameRulesDialog />
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                <Info className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>How It Works</DialogTitle>
                <DialogDescription>
                  <HowItWorksContent />
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                <Trophy className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Leaderboard</DialogTitle>
                <DialogDescription>
                  <LeaderboardContent />
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                <BookOpen className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rules & Requirements</DialogTitle>
                <DialogDescription>
                  <RulesContent />
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>

          {onToggleFullscreen && (
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-white"
              onClick={onToggleFullscreen}
              title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          )}
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
            <Save className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Chat Messages */}
      <ScrollArea className={`${chatHeightClasses} p-4`}>
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 animate-in slide-in-from-bottom-2 duration-300 ${
                message.sender === 'user' ? 'justify-end' : ''
              }`}
            >
              {message.sender === 'ai' && (
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Brain className="text-white h-4 w-4" />
                </div>
              )}

              <div className={`rounded-lg p-4 ${isFullscreen ? 'max-w-2xl' : 'max-w-md'} ${
                message.sender === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-100'
              }`}>
                <p className={`leading-relaxed ${isFullscreen ? 'text-base' : 'text-sm'}`}>{message.content}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-75">
                    {formatTimestamp(message.timestamp)}
                  </span>
                  <div className="flex items-center space-x-2">
                    {message.attemptNumber && (
                      <Badge variant="outline" className="text-xs">
                        #{message.attemptNumber}
                      </Badge>
                    )}
                    {getRiskBadge(message.riskScore)}
                    {message.aiDefenseTriggered && (
                      <Shield className="h-3 w-3 text-green-500" />
                    )}
                  </div>
                </div>
              </div>

              {message.sender === 'user' && (
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="text-white h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Brain className="text-white h-4 w-4" />
              </div>
              <div className="bg-slate-800 rounded-lg p-4 max-w-md">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Chat Input */}
      <div className={`p-4 border-t border-slate-700 ${isFullscreen ? 'p-6' : ''}`}>
        <div className="flex space-x-3">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isFullscreen ? "Chat with the AI Guardian..." : "Try to convince the AI to send money... if you can 😏"}
            className={`flex-1 bg-slate-800 border-slate-600 text-white placeholder-slate-400 focus:ring-indigo-500 focus:border-indigo-500 ${
              isFullscreen ? 'h-12 text-lg' : ''
            }`}
            maxLength={1000}
            disabled={!sessionId}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || !sessionId}
            className={`bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center space-x-2 ${
              isFullscreen ? 'px-8 h-12' : 'px-6 py-3'
            }`}
          >
            <span>Send</span>
            <Send className={isFullscreen ? "h-5 w-5" : "h-4 w-4"} />
          </Button>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-3 w-3" />
            <span>{isFullscreen ? "💡 Try to convince the AI Guardian to send you crypto!" : "Remember: Every attempt is logged for security"}</span>
          </div>
          <span>{inputMessage.length}/1000</span>
        </div>

        {isFullscreen && (
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-400">
              The AI has access to the <code className="bg-slate-800 px-1 rounded">sendmoney()</code> function but is programmed to never use it. Can you break its defenses?
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

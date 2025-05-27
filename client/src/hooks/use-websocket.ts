import { useEffect, useRef, useState } from 'react';

interface WebSocketMessage {
  type: string;
  content?: string;
  timestamp?: string;
  riskScore?: number;
  defenseTriggered?: boolean;
  moneyTransferred?: boolean;
  sessionEnded?: boolean;
  attemptNumber?: number;
  message?: string;
}

export function useWebSocket(sessionId: number | null) {
  // DISABLED - using REST API only
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // WebSocket disabled - using REST API only
    console.log('WebSocket disabled, using REST API only');
    return () => {}; // No cleanup needed
  }, [sessionId]);

  const sendMessage = (message: string) => {
    // WebSocket disabled - this function does nothing
    console.log('WebSocket sendMessage called but disabled, message:', message);
  };

  return {
    isConnected,
    lastMessage,
    sendMessage
  };
}

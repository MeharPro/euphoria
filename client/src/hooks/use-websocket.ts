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
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      setIsConnected(true);
      console.log('Connected to WebSocket');
    };

    ws.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        setLastMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket');
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [sessionId]);

  const sendMessage = (message: string) => {
    if (ws.current?.readyState === WebSocket.OPEN && sessionId) {
      ws.current.send(JSON.stringify({
        type: 'chat_message',
        sessionId,
        message
      }));
    }
  };

  return {
    isConnected,
    lastMessage,
    sendMessage
  };
}

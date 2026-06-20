"use client";

import Cookies from 'js-cookie';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';

import { useAuth } from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (user && !socket) {
      const token = Cookies.get('access_token');
      const socketUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';
      
      const newSocket = io(socketUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
      });

      // Use queueMicrotask to avoid sync state update during render/effect 
      // which satisfies strict React 19 lint rules
      queueMicrotask(() => setSocket(newSocket));

      return () => {
        newSocket.disconnect();
        setSocket(null);
        setIsConnected(false);
      };
    } else if (!user && socket) {
      socket.disconnect();
      queueMicrotask(() => {
        setSocket(null);
        setIsConnected(false);
      });
    }
  }, [user, socket]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}

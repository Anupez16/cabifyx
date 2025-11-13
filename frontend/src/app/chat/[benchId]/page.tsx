'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Send, 
  ArrowLeft, 
  Users, 
  Image as ImageIcon,
  Smile,
  MoreVertical,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { getChatMessages, sendChatMessage } from '@/lib/api';
import { ChatMessage } from '@/types';

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const benchId = params.benchId as string;
  
  const { user, token } = useRideStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Please login to access chat');
      router.push('/auth/login');
      return;
    }

    loadMessages();
    
    // Simulate real-time messages
    const interval = setInterval(() => {
      simulateIncomingMessage();
    }, 15000); // Every 15 seconds

    return () => clearInterval(interval);
  }, [benchId, token]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      const response = await getChatMessages(benchId, token);
      
      if (response.success && response.data) {
        setMessages(response.data);
      }
      
      // Add some mock initial messages
      const mockMessages: ChatMessage[] = [
        {
          id: '1',
          benchId,
          senderId: 'user-2',
          senderName: 'Sarah Johnson',
          message: 'Hey! I\'m also heading to the same area 👋',
          timestamp: new Date(Date.now() - 300000).toISOString(),
          type: 'text',
        },
        {
          id: '2',
          benchId,
          senderId: user?.id || 'current-user',
          senderName: user?.name || 'You',
          message: 'Great! Should we pick the same vehicle type?',
          timestamp: new Date(Date.now() - 240000).toISOString(),
          type: 'text',
        },
        {
          id: '3',
          benchId,
          senderId: 'user-2',
          senderName: 'Sarah Johnson',
          message: 'Sure! I think a car would be comfortable for both of us.',
          timestamp: new Date(Date.now() - 180000).toISOString(),
          type: 'text',
        },
      ];
      
      setMessages(mockMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
      toast.error('Failed to load chat messages');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateIncomingMessage = () => {
    const randomMessages = [
      'Should we meet at the pickup point?',
      'What time are you planning to leave?',
      'I\'m running a bit late, is that okay?',
      'Perfect! See you soon 😊',
    ];
    
    // 30% chance of receiving a message
    if (Math.random() > 0.7) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        benchId,
        senderId: 'user-2',
        senderName: 'Sarah Johnson',
        message: randomMessages[Math.floor(Math.random() * randomMessages.length)],
        timestamp: new Date().toISOString(),
        type: 'text',
      };
      
      setMessages((prev) => [...prev, newMessage]);
      toast.info('New message from Sarah Johnson');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputMessage.trim()) {
      return;
    }

    if (!token) {
      toast.error('Please login to send messages');
      return;
    }

    setIsSending(true);
    
    try {
      const response = await sendChatMessage(benchId, inputMessage, token);
      
      if (response.success && response.data) {
        const newMessage: ChatMessage = {
          ...response.data,
          senderId: user?.id || 'current-user',
          senderName: user?.name || 'You',
        };
        
        setMessages((prev) => [...prev, newMessage]);
        setInputMessage('');
      } else {
        toast.error('Failed to send message');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const isMyMessage = (senderId: string) => {
    return senderId === user?.id || senderId === 'current-user';
  };

  if (!token) {
    return null;
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl h-[calc(100vh-200px)]">
        <Card className="border-none shadow-2xl h-full flex flex-col">
          {/* Chat Header */}
          <CardHeader className="border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.back()}
                  className="rounded-full"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-700 shadow-lg">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Share Bench Chat</CardTitle>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    2 members
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="rounded-full">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </div>
          </CardHeader>

          {/* Messages Container */}
          <CardContent className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="spinner mx-auto mb-4"></div>
                  <p className="text-gray-500 dark:text-gray-400">Loading messages...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {messages.map((message, index) => {
                    const isMine = isMyMessage(message.senderId);
                    const showAvatar = index === 0 || 
                      messages[index - 1].senderId !== message.senderId;
                    
                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-end space-x-2 max-w-[70%] ${isMine ? 'flex-row-reverse space-x-reverse' : ''}`}>
                          {/* Avatar */}
                          {!isMine && showAvatar && (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-700 text-xs font-bold text-white flex-shrink-0">
                              {message.senderName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          {!isMine && !showAvatar && <div className="w-8 flex-shrink-0" />}
                          
                          {/* Message Bubble */}
                          <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                            {showAvatar && !isMine && (
                              <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 ml-2">
                                {message.senderName}
                              </span>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2 shadow-md ${
                                isMine
                                  ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-br-none'
                                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-none'
                              }`}
                            >
                              <p className="text-sm break-words">{message.message}</p>
                            </div>
                            <span className={`text-xs text-gray-400 mt-1 ${isMine ? 'mr-2' : 'ml-2'}`}>
                              {formatTime(message.timestamp)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>
            )}
          </CardContent>

          {/* Message Input */}
          <div className="border-t border-gray-200 dark:border-gray-800 p-4">
            <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full flex-shrink-0"
              >
                <Smile className="h-5 w-5 text-gray-500" />
              </Button>
              
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full flex-shrink-0"
              >
                <ImageIcon className="h-5 w-5 text-gray-500" />
              </Button>

              <Input
                type="text"
                placeholder="Type a message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={isSending}
                className="flex-1"
              />

              <Button
                type="submit"
                size="icon"
                disabled={!inputMessage.trim() || isSending}
                className="rounded-full flex-shrink-0"
              >
                {isSending ? (
                  <div className="spinner h-5 w-5 border-2" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </form>

            <p className="text-xs text-center text-gray-400 mt-2">
              Messages are end-to-end encrypted
            </p>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
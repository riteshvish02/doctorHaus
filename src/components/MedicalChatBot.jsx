import React, { useState, useEffect, useRef } from 'react';
import { Send, Plus, Trash2, User, Bot, AlertTriangle, Heart, Phone } from 'lucide-react';
import io from 'socket.io-client';

const MedicalChatBot = () => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState({ username: 'Test User', email: 'test@example.com' });
  const [showEmergencyAlert, setShowEmergencyAlert] = useState(false);
  const messagesEndRef = useRef(null);

  // Mock JWT token for demo - replace with actual auth
    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4MDBmY2VhMjhmZWM5OWFiYWNkMTk5MSIsImlhdCI6MTc0OTgxMDIyMiwiZXhwIjoxNzQ5ODEzODIyfQ.Dh3Io9SwynkhbpVJs4Y-CVU1YjY7_e3vAZ9WnzIsCIc'
  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('https://rate-my-doctor.onrender.com', {
      auth: { token: mockToken },
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
      newSocket.emit('get_chat_history');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('chat_history', (chatHistory) => {
      setChats(chatHistory.map(chat => ({
        id: chat._id,
        title: chat.title,
        messages: chat.messages || [],
        createdAt: chat.createdAt
      })));
    });

    newSocket.on('message_received', (data) => {
      const { chatId, message } = data;
      setMessages(prev => [...prev, message]);
      updateChatInList(chatId, message);
    });

    newSocket.on('classification_result', (data) => {
      const { chatId, message } = data;
      setMessages(prev => [...prev, message]);
      updateChatInList(chatId, message);
      setIsLoading(false);
    });

    newSocket.on('new_chat_created', (data) => {
      const newChat = {
        id: data.chatId,
        title: data.title,
        messages: [],
        createdAt: new Date().toISOString()
      };
      setChats(prev => [newChat, ...prev]);
      setCurrentChat(newChat);
      setMessages([]);
    });

    newSocket.on('emergency_alert', (data) => {
      setShowEmergencyAlert(true);
      setTimeout(() => setShowEmergencyAlert(false), 10000);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      setIsLoading(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const updateChatInList = (chatId, message) => {
    setChats(prev => prev.map(chat => 
      chat.id === chatId 
        ? { ...chat, messages: [...(chat.messages || []), message] }
        : chat
    ));
  };

  const createNewChat = () => {
    if (socket) {
      socket.emit('create_new_chat');
    }
  };

  const selectChat = (chat) => {
    setCurrentChat(chat);
    setMessages(chat.messages || []);
  };

  const sendMessage = () => {
    if (!inputText.trim() || !socket || isLoading) return;

    setIsLoading(true);
    const symptoms = inputText.trim();
    
    socket.emit('classify_symptoms', {
      symptoms,
      chatId: currentChat?.id
    });

    setInputText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatDepartments = (departments) => {
    if (!departments || departments.length === 0) return '';
    return departments.map(dept => `${dept.korean} (${dept.english})`).join(', ');
  };

  const renderMessage = (message, index) => {
    const isUser = message.type === 'user';
    const timestamp = new Date(message.timestamp).toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    return (
      <div key={index} className={`flex gap-3 mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
        {!isUser && (
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
        )}
        
        <div className={`max-w-[70%] ${isUser ? 'order-first' : ''}`}>
          <div className={`rounded-lg px-4 py-2 ${
            isUser 
              ? 'bg-blue-500 text-white ml-auto' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            
            {!isUser && message.departments && message.departments.length > 0 && (
              <div className="mt-3 p-3 bg-white rounded border-l-4 border-blue-400">
                <h4 className="font-medium text-gray-800 mb-2">🏥 추천 진료과</h4>
                <p className="text-sm text-gray-600">{formatDepartments(message.departments)}</p>
                
                {message.keywords && message.keywords.length > 0 && (
                  <div className="mt-2">
                    <span className="text-xs text-gray-500">감지된 키워드: </span>
                    <span className="text-xs text-blue-600">{message.keywords.join(', ')}</span>
                  </div>
                )}
                
                {message.isEmergency && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-xs font-medium">응급 상황 감지</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
            {timestamp}
          </div>
        </div>

        {isUser && (
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Emergency Alert */}
      {showEmergencyAlert && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white p-4 rounded-lg shadow-lg animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <div>
              <p className="font-bold">응급 상황!</p>
              <p className="text-sm">즉시 응급실 방문 또는 119 연락</p>
              <div className="flex gap-2 mt-2">
                <button className="bg-white text-red-500 px-3 py-1 rounded text-xs font-bold">
                  <Phone className="w-3 h-3 inline mr-1" />
                  119
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-800">의료 상담 AI</h1>
              <p className="text-xs text-gray-500">증상 분석 및 진료과 추천</p>
            </div>
          </div>
          
          <button
            onClick={createNewChat}
            className="w-full flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            새 상담 시작
          </button>
        </div>

        {/* Connection Status */}
        <div className="px-4 py-2 border-b border-gray-100">
          <div className="flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
              {isConnected ? '연결됨' : '연결 안됨'}
            </span>
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <p className="text-sm">아직 상담 기록이 없습니다.</p>
              <p className="text-xs mt-1">새 상담을 시작해보세요.</p>
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => selectChat(chat)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  currentChat?.id === chat.id ? 'bg-blue-50 border-blue-200' : ''
                }`}
              >
                <h3 className="font-medium text-gray-800 truncate">{chat.title}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(chat.createdAt).toLocaleDateString('ko-KR')}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  메시지 {chat.messages?.length || 0}개
                </p>
              </div>
            ))
          )}
        </div>

        {/* User Info */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{user.username}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="font-semibold text-gray-800">{currentChat.title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                증상을 입력하면 AI가 적절한 진료과를 추천해드립니다.
              </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-20">
                  <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">안녕하세요! 의료 상담 AI입니다.</p>
                  <p className="text-sm mt-2">현재 겪고 계신 증상을 자세히 설명해주세요.</p>
                  <div className="mt-4 text-xs text-gray-400 max-w-md mx-auto">
                    <p>⚠️ 본 서비스는 진료과 추천만 제공하며, 정확한 진단은 병원에서 받으시기 바랍니다.</p>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => renderMessage(message, index))
              )}
              
              {isLoading && (
                <div className="flex gap-3 mb-4">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-gray-100 rounded-lg px-4 py-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex gap-3">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="증상을 자세히 설명해주세요... (예: 기침이 2주째 계속되고 가래가 나와요)"
                  className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  rows="3"
                  disabled={!isConnected || isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={!inputText.trim() || !isConnected || isLoading}
                  className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  전송
                </button>
              </div>
              
              <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                <p>Enter로 전송 • Shift+Enter로 줄바꿈</p>
                <p className={isConnected ? 'text-green-600' : 'text-red-600'}>
                  {isConnected ? '● 연결됨' : '● 연결 끊김'}
                </p>
              </div>
            </div>
          </>
        ) : (
          /* Welcome Screen */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-md">
              <Heart className="w-16 h-16 mx-auto mb-6 text-blue-400" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">의료 상담 AI</h2>
              <p className="text-gray-600 mb-6">
                증상을 설명하시면 적절한 진료과를 추천해드립니다.
              </p>
              <button
                onClick={createNewChat}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                새 상담 시작하기
              </button>
              
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
                <h3 className="font-medium text-yellow-800 mb-2">⚠️ 중요 안내사항</h3>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• 본 서비스는 진료과 추천만 제공합니다</li>
                  <li>• 정확한 진단은 반드시 병원에서 받으세요</li>
                  <li>• 응급 상황시 즉시 119에 신고하세요</li>
                  <li>• 개인정보는 안전하게 보호됩니다</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalChatBot;
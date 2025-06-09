import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, MessageSquare, AlertTriangle, Stethoscope, Clock, CheckCircle, XCircle, Loader2, Globe, Phone, User, Bot } from 'lucide-react';

const MedicalChatBot = () => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [language, setLanguage] = useState('ko');
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState({ rating: 0, comments: '', helpful: null });
  const [showFeedback, setShowFeedback] = useState(false);
  const [connectionStats, setConnectionStats] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  // Generate session ID
  const generateSessionId = () => {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  // Initialize socket connection
  useEffect(() => {
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    
    const socketInstance = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      cors: {
        origin: "http://localhost:5173",
        credentials: true
      }
    });

    socketInstance.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
      
      // Create session
      socketInstance.emit('create_session', {
        sessionId: newSessionId,
        metadata: {
          userAgent: navigator.userAgent,
          language: language,
          timestamp: new Date()
        }
      });
    });

    socketInstance.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    // Handle welcome message
    socketInstance.on('connected', (data) => {
      addMessage({
        id: Date.now(),
        type: 'bot',
        content: data.message[language],
        timestamp: new Date(),
        isWelcome: true
      });
    });

    // Handle regular chat messages
    socketInstance.on('bot_response', (data) => {
      addMessage({
        id: data.messageId,
        type: 'bot',
        content: data.content,
        timestamp: new Date(data.timestamp),
        structured: data.structured
      });
    });

    // Handle conversation history
    socketInstance.on('conversation_history', (data) => {
      const formattedMessages = data.messages.map(msg => ({
        id: msg._id,
        type: msg.messageType,
        content: msg.content,
        timestamp: new Date(msg.createdAt),
        structured: msg.structuredData
      }));
      setMessages(formattedMessages);
    });

    // Handle analysis events
    socketInstance.on('analysis_started', (data) => {
      setIsAnalyzing(true);
      addMessage({
        id: data.messageId,
        type: 'system',
        content: data.message,
        timestamp: new Date(data.timestamp),
        isAnalyzing: true
      });
    });

    socketInstance.on('analysis_complete', (data) => {
      setIsAnalyzing(false);
      setAnalysisResult(data);
      
      addMessage({
        id: data.messageId,
        type: 'bot',
        content: formatAnalysisResult(data),
        timestamp: new Date(data.timestamp),
        isAnalysis: true,
        analysis: data.analysis,
        recommendations: data.recommendations
      });
      
      setShowFeedback(true);
    });

    // Handle emergency alerts
    socketInstance.on('emergency_alert', (data) => {
      setEmergencyAlert(data);
      addMessage({
        id: data.messageId,
        type: 'emergency',
        content: data.message,
        timestamp: new Date(data.timestamp),
        level: data.level,
        keywords: data.keywords
      });
    });

    // Handle follow-up suggestions
    socketInstance.on('follow_up_suggestions', (data) => {
      addMessage({
        id: data.messageId,
        type: 'bot',
        content: data.suggestions.join('\n'),
        timestamp: new Date(data.timestamp),
        isFollowUp: true,
        suggestions: data.suggestions
      });
    });

    // Handle department search results
    socketInstance.on('department_search_results', (data) => {
      setDepartments(data.results);
    });

    // Handle errors
    socketInstance.on('analysis_error', (data) => {
      setIsAnalyzing(false);
      addMessage({
        id: Date.now(),
        type: 'error',
        content: data.error,
        timestamp: new Date(data.timestamp)
      });
    });

    socketInstance.on('message_error', (data) => {
      addMessage({
        id: Date.now(),
        type: 'error',
        content: data.error,
        timestamp: new Date(data.timestamp)
      });
    });

    // Handle feedback submission
    socketInstance.on('feedback_submitted', (data) => {
      addMessage({
        id: Date.now(),
        type: 'system',
        content: data.message,
        timestamp: new Date(data.timestamp)
      });
      setShowFeedback(false);
      setFeedback({ rating: 0, comments: '', helpful: null });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Load conversation history on connect
  useEffect(() => {
    if (socket && isConnected && sessionId) {
      socket.emit('get_history', { sessionId, limit: 50 });
    }
  }, [socket, isConnected, sessionId]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (message) => {
    setMessages(prev => [...prev, message]);
  };

  const formatAnalysisResult = (data) => {
    const { analysis, recommendations } = data;
    
    let result = `📋 **${language === 'ko' ? '분석 결과' : 'Analysis Result'}**\n\n`;
    result += `${analysis.summary}\n\n`;
    result += `**${language === 'ko' ? '추천 진료과' : 'Recommended Departments'}:**\n`;
    
    recommendations.forEach(rec => {
      result += `• ${rec.department[language]} (${rec.confidence}%)\n`;
    });
    
    result += `\n${analysis.disclaimer}`;
    
    return result;
  };

  const sendMessage = () => {
    if (!inputMessage.trim() || !socket) return;
    
    const message = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to UI immediately
    addMessage({
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    });
    
    // Send to server
    socket.emit('send_message', {
      message,
      sessionId,
      language,
      messageType: 'user'
    });
  };

  const analyzeSymptoms = () => {
    if (!inputMessage.trim() || !socket) return;
    
    const symptoms = inputMessage.trim();
    setInputMessage('');
    
    // Add user message
    addMessage({
      id: Date.now(),
      type: 'user',
      content: symptoms,
      timestamp: new Date()
    });
    
    // Send for analysis
    socket.emit('analyze_symptoms', {
      symptomText: symptoms,
      sessionId,
      language,
      metadata: {
        userAgent: navigator.userAgent,
        timestamp: new Date()
      }
    });
  };

  const checkEmergency = () => {
    if (!inputMessage.trim() || !socket) return;
    
    socket.emit('emergency_check', {
      symptomText: inputMessage.trim(),
      language
    });
  };

  const searchDepartments = (query) => {
    if (!socket) return;
    
    socket.emit('search_departments', {
      query,
      language,
      limit: 10
    });
  };

  const submitFeedback = () => {
    if (!socket || !analysisResult) return;
    
    socket.emit('submit_feedback', {
      sessionId,
      feedback: {
        rating: feedback.rating,
        helpful: feedback.helpful,
        comments: feedback.comments,
        selectedDepartment: null,
        followUpAction: null
      },
      language
    });
  };

  const changeLanguage = (newLang) => {
    setLanguage(newLang);
    if (socket) {
      socket.emit('change_language', { language: newLang });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', { isTyping: true, sessionId });
      
      setTimeout(() => {
        socket.emit('typing', { isTyping: false, sessionId });
      }, 1000);
    }
  };

  const renderMessage = (message) => {
    const isUser = message.type === 'user';
    const isBot = message.type === 'bot';
    const isSystem = message.type === 'system';
    const isError = message.type === 'error';
    const isEmergency = message.type === 'emergency';
    
    return (
      <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`flex items-start max-w-3xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          {/* Avatar */}
          <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'}`}>
            {isUser ? (
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            ) : (
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isEmergency ? 'bg-red-500' : isError ? 'bg-gray-500' : 'bg-green-500'
              }`}>
                {isEmergency ? (
                  <AlertTriangle className="w-4 h-4 text-white" />
                ) : isError ? (
                  <XCircle className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>
            )}
          </div>
          
          {/* Message */}
          <div className={`px-4 py-2 rounded-lg ${
            isUser 
              ? 'bg-blue-500 text-white' 
              : isEmergency 
                ? 'bg-red-100 border-l-4 border-red-500 text-red-800'
                : isError
                  ? 'bg-gray-100 text-gray-800'
                  : isSystem
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
          }`}>
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>
            
            {message.isAnalyzing && (
              <div className="flex items-center mt-2">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                <span className="text-sm">Processing...</span>
              </div>
            )}
            
            {message.recommendations && (
              <div className="mt-3 p-3 bg-white rounded border">
                <h4 className="font-semibold mb-2">
                  {language === 'ko' ? '추천 진료과' : 'Recommended Departments'}:
                </h4>
                {message.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1">
                    <span>{rec.department[language]}</span>
                    <span className="text-sm font-medium">{rec.confidence}%</span>
                  </div>
                ))}
              </div>
            )}
            
            {message.suggestions && (
              <div className="mt-3">
                <div className="text-sm opacity-75 mb-2">
                  {language === 'ko' ? '추가 질문:' : 'Follow-up questions:'}
                </div>
                {message.suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputMessage(suggestion)}
                    className="block w-full text-left p-2 mb-1 bg-white rounded border hover:bg-gray-50 text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            
            <div className="text-xs opacity-50 mt-1">
              {message.timestamp.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Stethoscope className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">DoctorHaus AI</h1>
                <p className="text-sm text-gray-600">
                  {language === 'ko' ? '의료 상담 봇' : 'Medical Consultation Bot'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Connection Status */}
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600">
                  {isConnected ? (language === 'ko' ? '연결됨' : 'Connected') : (language === 'ko' ? '연결 안됨' : 'Disconnected')}
                </span>
              </div>
              
              {/* Language Toggle */}
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => changeLanguage('ko')}
                  className={`px-2 py-1 rounded text-sm ${language === 'ko' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  한국어
                </button>
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-2 py-1 rounded text-sm ${language === 'en' ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Alert */}
      {emergencyAlert && (
        <div className="bg-red-100 border-l-4 border-red-500 p-4 mx-4 mt-4 rounded">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <div>
              <h3 className="font-bold text-red-800">
                {language === 'ko' ? '응급 상황 감지' : 'Emergency Detected'}
              </h3>
              <p className="text-red-700">{emergencyAlert.message}</p>
              <p className="text-sm text-red-600 mt-1">
                {language === 'ko' ? '즉시 의료진의 도움을 받으세요.' : 'Seek immediate medical attention.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Chat Messages */}
          <div className="h-96 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{language === 'ko' ? '메시지를 입력하여 대화를 시작하세요.' : 'Start a conversation by typing a message.'}</p>
              </div>
            ) : (
              messages.map(renderMessage)
            )}
            
            {isAnalyzing && (
              <div className="flex justify-center">
                <div className="flex items-center space-x-2 text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'ko' ? '분석 중...' : 'Analyzing...'}</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => {
                  setInputMessage(e.target.value);
                  handleTyping();
                }}
                onKeyPress={handleKeyPress}
                placeholder={language === 'ko' ? '증상을 입력하세요...' : 'Describe your symptoms...'}
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!isConnected}
              />
              
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || !isConnected}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{language === 'ko' ? '전송' : 'Send'}</span>
              </button>
              
              <button
                onClick={analyzeSymptoms}
                disabled={!inputMessage.trim() || !isConnected || isAnalyzing}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Stethoscope className="w-4 h-4" />
                <span>{language === 'ko' ? '분석' : 'Analyze'}</span>
              </button>
              
              <button
                onClick={checkEmergency}
                disabled={!inputMessage.trim() || !isConnected}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>{language === 'ko' ? '응급' : 'Emergency'}</span>
              </button>
            </div>
            
            {/* Quick Actions */}
            <div className="flex space-x-2 mt-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchDepartments(e.target.value);
                }}
                placeholder={language === 'ko' ? '진료과 검색...' : 'Search departments...'}
                className="flex-1 px-3 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            
            {/* Department Search Results */}
            {departments.length > 0 && (
              <div className="mt-2 p-2 bg-gray-50 rounded max-h-32 overflow-y-auto">
                <div className="text-sm font-medium mb-1">
                  {language === 'ko' ? '진료과 목록:' : 'Departments:'}
                </div>
                {departments.map(dept => (
                  <div key={dept.id} className="py-1 px-2 hover:bg-gray-100 rounded text-sm cursor-pointer"
                       onClick={() => setInputMessage(dept.name[language])}>
                    {dept.name[language]} ({dept.code})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Feedback Modal */}
        {showFeedback && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-bold mb-4">
                {language === 'ko' ? '피드백' : 'Feedback'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {language === 'ko' ? '도움이 되었나요?' : 'Was this helpful?'}
                  </label>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setFeedback(prev => ({ ...prev, helpful: true }))}
                      className={`px-4 py-2 rounded ${feedback.helpful === true ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
                    >
                      {language === 'ko' ? '예' : 'Yes'}
                    </button>
                    <button
                      onClick={() => setFeedback(prev => ({ ...prev, helpful: false }))}
                      className={`px-4 py-2 rounded ${feedback.helpful === false ? 'bg-red-500 text-white' : 'bg-gray-200'}`}
                    >
                      {language === 'ko' ? '아니오' : 'No'}
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {language === 'ko' ? '평점 (1-5)' : 'Rating (1-5)'}
                  </label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => setFeedback(prev => ({ ...prev, rating: star }))}
                        className={`w-8 h-8 rounded ${feedback.rating >= star ? 'bg-yellow-400' : 'bg-gray-200'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {language === 'ko' ? '의견' : 'Comments'}
                  </label>
                  <textarea
                    value={feedback.comments}
                    onChange={(e) => setFeedback(prev => ({ ...prev, comments: e.target.value }))}
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                    placeholder={language === 'ko' ? '의견을 입력하세요...' : 'Enter your comments...'}
                  />
                </div>
              </div>
              
              <div className="flex space-x-2 mt-6">
                <button
                  onClick={submitFeedback}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  {language === 'ko' ? '제출' : 'Submit'}
                </button>
                <button
                  onClick={() => setShowFeedback(false)}
                  className="flex-1 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  {language === 'ko' ? '취소' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalChatBot;
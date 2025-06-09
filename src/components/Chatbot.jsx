import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, User, Bot, Stethoscope, Clock, MapPin, Phone } from 'lucide-react';
import Nav from './Nav';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: '안녕하세요! DoctorHaus AI입니다. 증상을 말씀해 주시면 적합한 진료과를 추천해 드릴게요.',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const simulateAIResponse = (userInput) => {
    // Simulate AI processing
    setIsTyping(true);
    
    setTimeout(() => {
      const responses = {
        '목이 따끔거리고 열이 나요': {
          departments: ['이비인후과 (ENT)', '내과 (Internal Medicine)'],
          confidence: '92%',
          explanation: '목의 따끔거림과 발열 증상은 주로 상기도 감염과 관련이 있습니다.'
        },
        '기침이 멈추지 않아요': {
          departments: ['호흡기내과 (Pulmonology)', '내과 (Internal Medicine)'],
          confidence: '89%',
          explanation: '지속적인 기침은 호흡기 질환의 가능성이 높습니다.'
        },
        '배가 아프고 설사를 해요': {
          departments: ['소화기내과 (Gastroenterology)', '내과 (Internal Medicine)'],
          confidence: '91%',
          explanation: '복통과 설사 증상은 소화기계 문제를 시사합니다.'
        }
      };

      const response = responses[userInput] || {
        departments: ['내과 (Internal Medicine)', '가정의학과 (Family Medicine)'],
        confidence: '85%',
        explanation: '증상을 바탕으로 일반적인 진료과를 추천드립니다. 정확한 진단을 위해 의료진과 상담하시기 바랍니다.'
      };

      const botMessage = {
        id: Date.now(),
        type: 'bot',
        content: `추천 진료과: ${response.departments.join(', ')}\n신뢰도: ${response.confidence}\n\n${response.explanation}`,
        departments: response.departments,
        confidence: response.confidence,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    simulateAIResponse(inputText);
    setInputText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('ko-KR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  return (
    <div className="min-h-screen ">
      <Nav/>

      {/* Main Chat Container */}
      <div className="max-w-4xl mx-auto p-4 py-20">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Chat Header */}
          <div className="fixed bg-gradient-to-r from-blue-500 to-indigo-500 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">AI 의료 상담</h2>
                <p className="text-blue-100">증상을 입력하시면 적합한 진료과를 추천해 드립니다</p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-3 max-w-xs lg:max-w-md ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'user' 
                      ? 'bg-blue-600' 
                      : 'bg-emerald-500'
                  }`}>
                    {message.type === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}>
                    {message.type === 'bot' && message.departments ? (
                      <div className="space-y-3">
                        <div className="font-medium text-emerald-600">
                          📋 추천 진료과
                        </div>
                        <div className="space-y-2">
                          {message.departments.map((dept, idx) => (
                            <div key={idx} className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="font-medium text-blue-800">{dept}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span className="font-medium">신뢰도:</span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                            {message.confidence}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {message.content.split('\n\n')[1]}
                        </p>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                    <div className={`text-xs mt-2 ${
                      message.type === 'user' ? 'text-blue-100' : 'text-gray-400'
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 bg-white border-t border-gray-200">
            <div className="flex space-x-4">
              <div className="flex-1 relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="증상을 자세히 설명해 주세요... (예: 목이 따끔거리고 열이 나요)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  rows="3"
                />
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 h-fit"
              >
                <Send className="w-5 h-5" />
                <span className="font-medium">전송</span>
              </button>
            </div>
            
            {/* Quick Examples */}
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">빠른 예시:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  '목이 따끔거리고 열이 나요',
                  '기침이 멈추지 않아요',
                  '배가 아프고 설사를 해요'
                ].map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputText(example)}
                    className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors duration-200"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 text-center text-sm text-gray-500 bg-white rounded-lg p-4">
          ⚠️ 이 서비스는 의료진의 진단을 대체하지 않습니다. 정확한 진단을 위해서는 반드시 의료진과 상담하시기 바랍니다.
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
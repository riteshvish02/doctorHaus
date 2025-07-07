import React, { useState, useEffect, useRef } from "react";
import { Send, User, Bot, AlertTriangle, Heart, Phone, Menu, X } from "lucide-react";
import io from "socket.io-client";
import { useSnackbar } from "notistack";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const Chatbot = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const UserData = useSelector((state) => state.User);
  const navigate = useNavigate();
  const [user, setUser] = useState({ username: "Loading...", email: "" });
  const [showEmergencyAlert, setShowEmergencyAlert] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("연결 중...");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const userToken = localStorage.getItem("userToken");

    if (!userToken) {
      console.error("No token found in localStorage");
      setConnectionStatus("토큰 없음");
      enqueueSnackbar("로그인이 필요합니다", { variant: "error" });
      return;
    }

    const newSocket = io("https://rate-my-doctor.onrender.com", {
      auth: { token: userToken },
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      setConnectionStatus("연결됨");
      enqueueSnackbar("서버에 연결되었습니다", {
        variant: "success",
        autoHideDuration: 2000,
      });
      newSocket.emit("get_chat_history", { page: 1, limit: 1 });
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
      setConnectionStatus("연결 끊김");
      enqueueSnackbar("서버 연결이 끊어졌습니다", { variant: "error" });
    });

    newSocket.on("connection_confirmed", (data) => {
      setConnectionStatus("연결 완료");
    });

    newSocket.on("chat_history", (data) => {
      if (data.chats && data.chats.length > 0) {
        const latestChat = data.chats[0];
        setCurrentChatId(latestChat._id);
        setMessages(latestChat.messages || []);
        enqueueSnackbar("이전 대화를 불러왔습니다", {
          variant: "info",
          autoHideDuration: 2000,
        });
      }
    });

    newSocket.on("message_received", (data) => {
      setMessages((prev) => [...prev, data.message]);
    });

    newSocket.on("ai_typing", (data) => {
      setIsTyping(data.isTyping);
    });

    newSocket.on("classification_result", (data) => {
      setMessages((prev) => [...prev, data.message]);
      setIsLoading(false);
      setIsTyping(false);
    });

    newSocket.on("new_chat_created", (data) => {
      setCurrentChatId(data.chatId);
    });

    newSocket.on("emergency_alert", (data) => {
      setShowEmergencyAlert(data);
      // enqueueSnackbar("응급 상황이 감지되었습니다!", {
      //   variant: "error",
      //   persist: true,
      //   action: (
      //     <button
      //       onClick={() => window.open("tel:119")}
      //       className="text-white bg-red-600 px-3 py-1 rounded"
      //     >
      //       <Phone className="inline mr-1" size={14} /> 119 호출
      //     </button>
      //   ),
      // });
      setTimeout(() => setShowEmergencyAlert(false), 10000);
    });

    newSocket.on("validation_error", (error) => {
      setIsLoading(false);
      setIsTyping(false);
      enqueueSnackbar(error.message || "입력값 검증에 실패했습니다", {
        variant: "error",
      });
    });

    newSocket.on("classification_error", (error) => {
      setIsLoading(false);
      setIsTyping(false);
      enqueueSnackbar(error.message || "증상 분석에 실패했습니다", {
        variant: "error",
      });
    });

    newSocket.on("rate_limit_exceeded", (data) => {
      setIsLoading(false);
      setIsTyping(false);
      enqueueSnackbar(
        data.message || "요청이 너무 많습니다. 잠시 후 다시 시도해주세요",
        {
          variant: "warning",
          autoHideDuration: 5000,
        }
      );
    });

    newSocket.on("error", (error) => {
      setIsLoading(false);
      setIsTyping(false);
      enqueueSnackbar(error.message || "서버 오류가 발생했습니다", {
        variant: "error",
      });
    });

    try {
      setUser(UserData.user);
    } catch (err) {
      enqueueSnackbar("사용자 정보를 불러오는데 실패했습니다", {
        variant: "error",
      });
      return navigate("/");
    }

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [enqueueSnackbar]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = () => {
    if (!inputText.trim() || !socket || isLoading) return;

    setIsLoading(true);
    const symptoms = inputText.trim();

    // Send to backend - it will handle creating chat if needed
    socket.emit("classify_symptoms", {
      symptoms,
      chatId: currentChatId, // Send current chat ID, null if no chat exists yet
    });

    setInputText("");
    
    // Close sidebar on mobile after sending message
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatDepartments = (departments) => {
    if (!departments || departments.length === 0) return "";
    return departments
      .map((dept) => `${dept.korean} (${dept.english})`)
      .join(", ");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const renderMessage = (message, index) => {
    const isUser = message.type === "user";
    const timestamp = new Date(message.timestamp).toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <div
        key={index}
        className={`flex gap-2 sm:gap-3 mb-3 sm:mb-4 ${
          isUser ? "justify-end" : "justify-start"
        }`}
      >
        {!isUser && (
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
        )}

        <div className={`max-w-[85%] sm:max-w-[70%] ${isUser ? "order-first" : ""}`}>
          <div
            className={`rounded-lg px-3 py-2 sm:px-4 sm:py-2 ${
              isUser
                ? "bg-blue-500 text-white ml-auto"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>

            {!isUser &&
              message.departments &&
              message.departments.length > 0 && (
                <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-white rounded border-l-4 border-blue-400">
                  <h4 className="font-medium text-gray-800 mb-1 sm:mb-2 text-sm">
                    🏥 추천 진료과
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600">
                    {formatDepartments(message.departments)}
                  </p>

                  {message.keywords && message.keywords.length > 0 && (
                    <div className="mt-1 sm:mt-2">
                      <span className="text-xs text-gray-500">
                        감지된 키워드:{" "}
                      </span>
                      <span className="text-xs text-blue-600">
                        {message.keywords.join(", ")}
                      </span>
                    </div>
                  )}

                  {message.isEmergency && (
                    <div className="mt-1 sm:mt-2 p-2 bg-red-50 border border-red-200 rounded">
                      <div className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="text-xs font-medium">
                          응급 상황 감지
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>

          <div
            className={`text-xs text-gray-500 mt-1 ${
              isUser ? "text-right" : "text-left"
            }`}
          >
            {timestamp}
          </div>
        </div>

        {isUser && (
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 relative">
      {/* Emergency Alert */}
      {showEmergencyAlert && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto sm:right-4 z-[9999999] bg-red-500 text-white p-3 sm:p-4 rounded-lg shadow-lg animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-bold text-sm sm:text-base">응급 상황!</p>
              <p className="text-xs sm:text-sm">{showEmergencyAlert.message}</p>
              <div className="flex gap-2 mt-2">
                <button 
                  onClick={() => window.open("tel:119")}
                  className="bg-white text-red-500 px-2 py-1 sm:px-3 sm:py-1 rounded text-xs font-bold"
                >
                  <Phone className="w-3 h-3 inline mr-1" />
                  119
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-50 
        w-72 sm:w-80 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-3 sm:p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center overflow-hidden">
                <img
                  src="/Screenshot 2025-04-04 103416.png"
                  alt="DoctorHaus Logo"
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="font-bold text-gray-800 text-sm sm:text-base">DoctorHaus</h1>
                <p className="text-xs text-gray-500 truncate">
                  지속적인 상담 & 진료과 추천
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(-1)}
                className="text-gray-600 cursor-pointer hover:text-black text-sm px-2 py-1 rounded hover:bg-gray-100"
              >
                ← Back
              </button>
              <button
                onClick={toggleSidebar}
                className="lg:hidden p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Info */}
        <div className="flex-1 p-3 sm:p-4 overflow-y-auto">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-blue-800 mb-2 text-sm sm:text-base">📋 현재 상담</h3>
            <p className="text-sm text-blue-600 mb-2 sm:mb-3">
              {messages.length === 0
                ? "새로운 상담을 시작하세요"
                : `총 ${messages.length}개의 메시지`}
            </p>

            {messages.length > 0 && (
              <div className="text-xs text-blue-500">
                마지막 활동:{" "}
                {new Date(
                  messages[messages.length - 1]?.timestamp
                ).toLocaleString("ko-KR")}
              </div>
            )}
          </div>

          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-medium text-yellow-800 mb-2 text-sm sm:text-base">⚠️ 안내사항</h3>
            <ul className="text-xs sm:text-sm text-yellow-700 space-y-1">
              <li>• 정확한 진단은 병원에서 받으세요</li>
              <li>• 응급시 즉시 119에 신고하세요</li>
            </ul>
          </div>
        </div>

        {/* User Info */}
        <div className="p-3 sm:p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-400 rounded-full flex items-center justify-center">
              <User className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {user.username}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="p-3 sm:p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-1 rounded-lg hover:bg-gray-100"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-gray-800 text-sm sm:text-base truncate">지속적인 의료 상담</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                증상을 입력하면 AI가 적절한 진료과를 추천해드립니다.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-gray-500">
                {isConnected ? "연결됨" : "연결 끊김"}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-8 sm:mt-20 px-4">
              <Heart className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 text-gray-300" />
              <p className="text-base sm:text-lg font-medium">
                안녕하세요! 의료 상담 AI입니다.
              </p>
              <p className="text-sm mt-2">
                현재 겪고 계신 증상을 자세히 설명해주세요.
              </p>
              <p className="text-sm mt-2 text-blue-500">
                💡 대화 내용은 자동으로 저장되어 언제든 이어서 상담할 수 있습니다.
              </p>
              <div className="mt-4 text-xs text-gray-400 max-w-md mx-auto">
                <p>
                  ⚠️ 본 서비스는 진료과 추천만 제공하며, 정확한 진단은 병원에서
                  받으시기 바랍니다.
                </p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => renderMessage(message, index))
          )}

          {(isLoading || isTyping) && (
            <div className="flex gap-2 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div className="bg-gray-100 rounded-lg px-3 py-2 sm:px-4 sm:py-2">
                <div className="flex gap-1">
                  <div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  ></div>
                  <div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2 sm:gap-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="증상을 자세히 설명해주세요... (예: 기침이 2주째 계속되고 가래가 나와요)"
              className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 sm:px-4 sm:py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
              rows="3"
              disabled={!isConnected || isLoading}
            />
            <button
              onClick={sendMessage}
              disabled={!inputText.trim() || !isConnected || isLoading}
              className="bg-blue-500 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2 flex-shrink-0"
            >
              <Send className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">전송</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-2 text-xs text-gray-500 gap-1 sm:gap-0">
            <p>Enter로 전송 • Shift+Enter로 줄바꿈</p>
            <p className={`flex items-center gap-1 ${isConnected ? "text-green-600" : "text-red-600"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? "bg-green-600" : "bg-red-600"}`} />
              {isConnected ? "연결됨" : "연결 끊김"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
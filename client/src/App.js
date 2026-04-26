import React, { useEffect, useState, useRef } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Send, Users, MessageSquare, Terminal, Code2, LogOut } from "lucide-react";
import Landing from "./Landing";
import "./App.css";

const socket = io("http://localhost:5000");

const LANGUAGES = {
  javascript: "18.15.0",
  python: "3.10.0",
  java: "15.0.2",
  cpp: "10.2.0"
};

function App() {
  const [code, setCode] = useState("// Start coding...");
  const [language, setLanguage] = useState("javascript");
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState("");
  const [roomUsers, setRoomUsers] = useState([]);
  const [cursors, setCursors] = useState({});
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("receive_code", (data) => setCode(data));

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("receive_cursor", ({ cursor, username }) => {
      setCursors((prev) => ({
        ...prev,
        [username]: cursor,
      }));
    });

    socket.on("room_users", (users) => {
      setRoomUsers(users);
    });

    return () => {
      socket.off("receive_code");
      socket.off("receive_message");
      socket.off("receive_cursor");
      socket.off("room_users");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinRoom = (e) => {
    e.preventDefault();
    if (!roomId.trim() || !username.trim()) return;
    socket.emit("join_room", { roomId, username });
    setJoined(true);
  };

  const leaveRoom = () => {
    window.location.reload();
  };

  const handleChange = (value) => {
    setCode(value);
    socket.emit("send_code", { roomId, code: value });
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    socket.emit("send_message", {
      roomId,
      message: inputMsg,
      username,
    });

    setInputMsg("");
  };

  const runCode = async () => {
    try {
      setLoading(true);
      setOutput("Executing locally...");

      const res = await fetch("http://localhost:5000/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: language,
          code: code
        })
      });

      const data = await res.json();
      
      if (data.message) {
        setOutput(`Error: ${data.message}`);
      } else {
        setOutput(data.run.output || data.run.stderr || "Execution finished with no output.");
      }
      setLoading(false);

    } catch (err) {
      setOutput(`Error connecting to local server: ${err.message}`);
      setLoading(false);
    }
  };

  if (!joined) {
    return (
      <Landing 
        onJoin={joinRoom}
        roomId={roomId}
        setRoomId={setRoomId}
        username={username}
        setUsername={setUsername}
      />
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden p-2 gap-2 bg-[#0b0f19]">
      
      {/* SIDEBAR: Users & Cursors */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="glass-panel w-64 flex flex-col shrink-0 overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <span className="font-semibold tracking-wide">CollabCode</span>
          </div>
        </div>

        <div className="flex-1 p-4 cool-scroll">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3 text-gray-400 text-sm font-medium uppercase tracking-wider">
              <Users className="w-4 h-4" />
              <span>Participants ({roomUsers.length})</span>
            </div>
            <div className="space-y-2">
              <AnimatePresence>
                {roomUsers.map((u, i) => (
                  <motion.div 
                    key={u + i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/5"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-sm shadow-inner">
                      {u.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium truncate">
                      {u} {u === username && <span className="text-gray-400 text-xs">(You)</span>}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3 text-gray-400 text-sm font-medium uppercase tracking-wider">
              <MessageSquare className="w-4 h-4 cursor-default" />
              <span>Cursors</span>
            </div>
            <div className="space-y-1">
              {Object.entries(cursors).map(([u, pos]) => (
                <div key={u} className="text-xs flex justify-between bg-black/20 p-2 rounded-md">
                  <span className="text-gray-300 truncate w-32">{u}</span>
                  <span className="text-indigo-400 font-mono">Ln {pos.lineNumber}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-white/5">
          <button 
            onClick={leaveRoom}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" /> Leave Room
          </button>
        </div>
      </motion.div>

      {/* CENTER: Editor & Output */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col gap-2 min-w-0"
      >
        {/* Editor Info Bar */}
        <div className="glass-panel flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-3 border-b border-white/5 bg-gray-900/40">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-md bg-white/5 text-xs font-mono text-gray-300 border border-white/10 flex items-center gap-2">
                Room: <span className="text-white font-bold">{roomId}</span>
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-black/30 border border-white/10 rounded-md px-3 py-1.5 text-xs font-medium text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>
            <button 
              onClick={runCode}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 rounded-lg text-sm font-medium transition-all"
            >
              <Play className="w-4 h-4" />
              {loading ? "Running..." : "Run Code"}
            </button>
          </div>
          <div className="flex-1">
            <Editor
              height="100%"
              theme="vs-dark"
              language={language}
              value={code}
              options={{
                minimap: { enabled: false },
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 14,
                padding: { top: 16 },
                cursorSmoothCaretAnimation: true,
                smoothScrolling: true,
              }}
              onChange={(value) => {
                if (value !== code) handleChange(value);
              }}
              onMount={(editor) => {
                editor.onDidChangeCursorPosition((e) => {
                  socket.emit("cursor_move", {
                    roomId,
                    cursor: {
                      lineNumber: e.position.lineNumber,
                      column: e.position.column,
                    },
                    username,
                  });
                });
              }}
            />
          </div>
        </div>

        {/* Terminal Wrapper */}
        <div className="glass-panel h-48 flex flex-col overflow-hidden bg-black/40">
          <div className="px-4 py-2 border-b border-white/5 flex items-center gap-2 bg-gray-900/60">
            <Terminal className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Execution Output</span>
          </div>
          <pre className="flex-1 p-4 overflow-auto cool-scroll font-mono text-sm text-gray-300 whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      </motion.div>

      {/* RIGHT: Chat */}
      <motion.div 
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="glass-panel w-80 flex flex-col shrink-0 overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 bg-gray-900/40 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          <span className="font-semibold tracking-wide">Live Chat</span>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto cool-scroll space-y-4">
          <AnimatePresence>
            {messages.map((msg, idx) => {
              const isMe = msg.username === username;
              return (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <span className="text-xs text-gray-500 mb-1 ml-1">{isMe ? "You" : msg.username} • {msg.time}</span>
                  <div className={`px-4 py-2 rounded-2xl max-w-[90%] break-words text-sm ${
                    isMe 
                      ? "bg-indigo-600 text-white rounded-br-none" 
                      : "bg-gray-800 text-gray-200 rounded-bl-none border border-white/5"
                  }`}>
                    {msg.message}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 border-t border-white/5 bg-gray-900/40">
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button 
              type="submit"
              disabled={!inputMsg.trim()}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </motion.div>

    </div>
  );
}

export default App;
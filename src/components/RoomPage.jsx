import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import Navbar from './Navbar';

function RoomPage() {
    const { roomCode } = useParams();
    const navigate = useNavigate();
    const socketRef = useRef(null);
    const textareaRef = useRef(null);
    const isRemoteUpdate = useRef(false);
    const isInitialLoad = useRef(true);

    const [username] = useState(() => {
        const adj = ['Fast', 'Cool', 'Smart', 'Quick', 'Ninja'];
        const noun = ['Coder', 'Dev', 'Hacker', 'Builder', 'Maker'];
        return adj[Math.floor(Math.random() * adj.length)] +
            noun[Math.floor(Math.random() * noun.length)];
    });

    const [users, setUsers] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [code, setCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState('code');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        socketRef.current = io('http://localhost:5000');
        const socket = socketRef.current;

        socket.emit('join-room', { roomCode, username });

        // Sirf join karne wale ko saved code milega
        socket.on('load-code', (savedCode) => {
            isInitialLoad.current = true;
            setCode(savedCode || '// Yahan code likho...\n');
        });

        socket.on('users-updated', (updatedUsers) => {
            setUsers(updatedUsers);
        });

        socket.on('receive-message', (data) => {
            setMessages(prev => [...prev, data]);
        });

        // Sirf dusre log type karein tab update ho
        socket.on('code-updated', (newCode) => {
            // Agar apna hi update wapas aa raha ho to ignore karo
            if (isInitialLoad.current) {
                isInitialLoad.current = false;
                return;
            }

            const textarea = textareaRef.current;
            if (!textarea) return;

            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const scrollTop = textarea.scrollTop;

            isRemoteUpdate.current = true;
            setCode(newCode);

            requestAnimationFrame(() => {
                if (textareaRef.current) {
                    textareaRef.current.selectionStart = start;
                    textareaRef.current.selectionEnd = end;
                    textareaRef.current.scrollTop = scrollTop;
                }
                isRemoteUpdate.current = false;
            });
        });

        socket.on('user-joined', ({ username: joinedUser }) => {
            setMessages(prev => [...prev, {
                username: 'System',
                message: `${joinedUser} room mein aa gaya!`,
                time: new Date().toLocaleTimeString('en-IN', {
                    hour: '2-digit', minute: '2-digit'
                }),
                isSystem: true
            }]);
        });

        socket.on('user-left', ({ username: leftUser }) => {
            setMessages(prev => [...prev, {
                username: 'System',
                message: `${leftUser} room se chala gaya`,
                time: new Date().toLocaleTimeString('en-IN', {
                    hour: '2-digit', minute: '2-digit'
                }),
                isSystem: true
            }]);
        });

        return () => {
            socket.disconnect();
        };
    }, [roomCode, username]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = () => {
        if (!newMessage.trim()) return;
        socketRef.current.emit('send-message', {
            roomCode,
            message: newMessage,
            username
        });
        setNewMessage('');
    };

    const handleCodeChange = (e) => {
        if (isRemoteUpdate.current) return;
        const newCode = e.target.value;
        setCode(newCode);
        socketRef.current.emit('code-change', { roomCode, code: newCode });
    };

    const copyCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col">
            <Navbar />

            {/* Room Header */}
            <div className="border-b border-gray-800 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-gray-400 text-sm">Room:</span>
                    <span className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 font-mono text-indigo-400 font-bold tracking-widest">
                        {roomCode}
                    </span>
                    <button
                        onClick={copyCode}
                        className="text-sm px-3 py-1 rounded-lg border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-white transition-colors"
                    >
                        {copied ? '✓ Copied!' : 'Copy'}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-400 text-sm">{users.length} online</span>
                    <div className="flex -space-x-2 ml-2">
                        {users.slice(0, 4).map((user, i) => (
                            <div
                                key={i}
                                title={user.username}
                                className="w-7 h-7 rounded-full bg-indigo-600 border-2 border-gray-950 flex items-center justify-center text-xs font-bold"
                            >
                                {user.username[0]}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 120px)' }}>

                {/* Left — Code Editor */}
                <div className="flex-1 flex flex-col border-r border-gray-800">
                    <div className="flex border-b border-gray-800">
                        <button
                            onClick={() => setActiveTab('code')}
                            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'code'
                                ? 'text-white border-b-2 border-indigo-500'
                                : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            {'</>'} Code Editor
                        </button>
                        <button
                            onClick={() => setActiveTab('notes')}
                            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'notes'
                                ? 'text-white border-b-2 border-indigo-500'
                                : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            📝 Notes
                        </button>
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={code}
                        onChange={handleCodeChange}
                        spellCheck={false}
                        placeholder="// Yahan code likho..."
                        className="flex-1 bg-gray-900 text-green-400 font-mono text-sm p-4 resize-none focus:outline-none leading-relaxed"
                        style={{ fontFamily: "'Courier New', monospace" }}
                    />
                </div>

                {/* Right — Chat */}
                <div className="w-80 flex flex-col bg-gray-900">
                    <div className="px-4 py-3 border-b border-gray-800">
                        <p className="text-sm font-medium text-white">Live Chat</p>
                        <p className="text-xs text-gray-500">
                            Tum: <span className="text-indigo-400">{username}</span>
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                        {messages.length === 0 && (
                            <p className="text-gray-600 text-xs text-center mt-4">
                                Koi message nahi abhi — pehla message bhejo!
                            </p>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i} className={`${msg.isSystem ? 'text-center' : ''}`}>
                                {msg.isSystem ? (
                                    <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded-full">
                                        {msg.message}
                                    </span>
                                ) : (
                                    <div className={`flex flex-col ${msg.username === username
                                        ? 'items-end' : 'items-start'}`}
                                    >
                                        <span className="text-xs text-gray-500 mb-1">
                                            {msg.username} · {msg.time}
                                        </span>
                                        <div className={`px-3 py-2 rounded-xl text-sm max-w-xs break-words ${msg.username === username
                                            ? 'bg-indigo-600 text-white rounded-br-none'
                                            : 'bg-gray-800 text-gray-200 rounded-bl-none'
                                        }`}>
                                            {msg.message}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 border-t border-gray-800 flex gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Message likho..."
                            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                        />
                        <button
                            onClick={sendMessage}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm transition-colors"
                        >
                            →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RoomPage;
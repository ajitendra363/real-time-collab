import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

function HomePage() {
    const [roomCode, setRoomCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const createRoom = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('http://localhost:5000/api/rooms/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (data.success) {
                navigate(`/room/${data.roomCode}`);
            }
        } catch (err) {
            setError('Server se connect nahi ho pa raha. Server chalu hai?');
        }
        setLoading(false);
    };

    const joinRoom = async () => {
        if (!roomCode.trim()) {
            setError('Room code daalo!');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const res = await fetch('http://localhost:5000/api/rooms/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomCode: roomCode.trim() })
            });
            const data = await res.json();
            if (data.success) {
                navigate(`/room/${data.roomCode}`);
            } else {
                setError('Room nahi mila! Code check karo.');
            }
        } catch (err) {
            setError('Server se connect nahi ho pa raha.');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <Navbar />

            <div className="max-w-4xl mx-auto px-6 pt-20 pb-10 text-center">

                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-2 mb-6">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
                    <span className="text-indigo-400 text-sm">Real-time collaboration</span>
                </div>

                {/* Heading */}
                <h1 className="text-5xl font-bold mb-4 leading-tight">
                    Code karo saath mein,{' '}
                    <span className="text-indigo-400">live</span>
                </h1>
                <p className="text-gray-400 text-lg mb-12 max-w-xl mx-auto">
                    Room banao, code share karo, real-time mein collaborate karo —
                    koi login nahi, seedha kaam shuru
                </p>

                {/* Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">

                    {/* Create Room */}
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 text-left hover:border-indigo-500/50 transition-colors">
                        <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-4">
                            <span className="text-indigo-400 text-xl font-bold">+</span>
                        </div>
                        <h2 className="text-white font-semibold text-lg mb-2">Naya Room Banao</h2>
                        <p className="text-gray-400 text-sm mb-6">
                            Ek unique room code milega — dosto ko share karo
                        </p>
                        <button
                            onClick={createRoom}
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                        >
                            {loading ? 'Ban raha hai...' : 'Room Banao'}
                        </button>
                    </div>

                    {/* Join Room */}
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 text-left hover:border-teal-500/50 transition-colors">
                        <div className="w-10 h-10 bg-teal-500/20 rounded-xl flex items-center justify-center mb-4">
                            <span className="text-teal-400 text-xl">→</span>
                        </div>
                        <h2 className="text-white font-semibold text-lg mb-2">Room Join Karo</h2>
                        <p className="text-gray-400 text-sm mb-4">
                            Dost ne jo code diya hai woh yahan daalo
                        </p>
                        <input
                            type="text"
                            placeholder="Room code (e.g. DOXPKR)"
                            value={roomCode}
                            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                            onKeyDown={(e) => e.key === 'Enter' && joinRoom()}
                            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 mb-3 font-mono tracking-widest text-center"
                            maxLength={6}
                        />
                        <button
                            onClick={joinRoom}
                            disabled={loading}
                            className="w-full bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                        >
                            {loading ? 'Join ho raha hai...' : 'Join Karo'}
                        </button>
                    </div>

                </div>

                {/* Error */}
                {error && (
                    <div className="mt-6 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm max-w-2xl mx-auto">
                        {error}
                    </div>
                )}

            </div>
        </div>
    );
}

export default HomePage;
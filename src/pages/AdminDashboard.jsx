import React, { useState, useEffect } from 'react';
// Path apne project ke hisaab se check kar lein
import ContentModal from '../components/ContentModal'; 
import { fetchContentStats } from '../api/adminApi';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total_posts: 0,
        total_reels: 0,
        total_nex_moments: 0,
        pending_reports: 0
    });

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedType, setSelectedType] = useState(null);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await fetchContentStats();
            setStats(prev => ({
                ...prev,
                total_posts: data.total_posts || 0,
                total_reels: data.total_reels || 0,
                total_nex_moments: data.total_nex_moments || 0,
            }));
        } catch (error) {
            console.error("Failed to fetch stats", error);
        }
    };

    // CLICK HANDLER
 const handleCardClick = (type) => {
    console.log("1. Card Clicked:", type);
    setSelectedType(type);
    setModalOpen(true);
    console.log("2. Modal state set to true");
};

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Content Activity</h2>
                <p className="text-gray-500">Total published content</p>
            </div>

            <div className="flex flex-col gap-4 max-w-lg">
                
                {/* CARD: POSTS */}
                <div 
                    onClick={() => handleCardClick('posts')}
                    className="flex items-center p-4 bg-white border border-gray-100 rounded-xl cursor-pointer hover:shadow-md hover:border-blue-300 transition-all select-none"
                >
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg mr-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500 tracking-wide uppercase">Total Posts</p>
                        <h3 className="text-2xl font-extrabold text-gray-800">{stats.total_posts}</h3>
                    </div>
                </div>

                {/* CARD: REELS */}
                <div 
                    onClick={() => handleCardClick('reels')}
                    className="flex items-center p-4 bg-white border border-gray-100 rounded-xl cursor-pointer hover:shadow-md hover:border-red-300 transition-all select-none"
                >
                    <div className="p-3 bg-red-50 text-red-500 rounded-lg mr-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500 tracking-wide uppercase">Total Reels</p>
                        <h3 className="text-2xl font-extrabold text-gray-800">{stats.total_reels}</h3>
                    </div>
                </div>

                {/* CARD: NEX MOMENTS */}
                <div 
                    onClick={() => handleCardClick('moments')}
                    className="flex items-center p-4 bg-white border border-gray-100 rounded-xl cursor-pointer hover:shadow-md hover:border-purple-300 transition-all select-none"
                >
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-lg mr-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500 tracking-wide uppercase">Nex Moments</p>
                        <h3 className="text-2xl font-extrabold text-gray-800">{stats.total_nex_moments}</h3>
                    </div>
                </div>

            </div>

            {/* MODAL */}
            <ContentModal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                type={selectedType} 
            />
        </div>
    );
};

export default AdminDashboard;
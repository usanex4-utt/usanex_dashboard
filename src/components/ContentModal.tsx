import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { fetchPostsDetails, fetchReelsDetails, fetchMomentsDetails, fetchReportsDetails } from '../api/adminApi'; 

interface ContentModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'posts' | 'reels' | 'moments' | 'reports' | null;
}

const ContentModal = ({ isOpen, onClose, type }: ContentModalProps) => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (isOpen && type) {
            loadData();
        }
    }, [isOpen, type]);

    const loadData = async () => {
        setLoading(true);
        setData([]);
        try {
            let result = [];
            if (type === 'posts') result = await fetchPostsDetails();
            if (type === 'reels') result = await fetchReelsDetails();
            if (type === 'moments') result = await fetchMomentsDetails();
            if (type === 'reports') result = await fetchReportsDetails();
            
            // Debug: Check browser console to see exactly what backend is sending
            console.log(`API Response for ${type}:`, result);
            
            setData(result || []);
        } catch (error) {
            console.error(`Error loading ${type}`, error);
            alert("Failed to fetch data. Please check your backend connection.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !type) return null;

    // Helper: Auto-detect Video URLs
    const checkIsVideo = (url: string) => {
        if (!url || typeof url !== 'string') return false;
        const videoExtensions = /\.(mp4|webm|ogg|mov|m3u8)$/i;
        return videoExtensions.test(url) || url.includes('video/upload');
    };

    // Helper: Auto-detect Media URL from any object key
    const extractMediaUrl = (item: any) => {
        const possibleKeys = ['media_url', 'video_url', 'image_url', 'file_url', 'url', 'media', 'image', 'video', 'attachment', 'cover'];
        
        // 1. Check known keys
        for (const key of possibleKeys) {
            if (item[key] && typeof item[key] === 'string' && item[key].startsWith('http')) {
                return item[key];
            }
        }
        
        // 2. If no known key, scan all values to find a URL string
        for (const key in item) {
            if (typeof item[key] === 'string' && (item[key].startsWith('http') || item[key].startsWith('/'))) {
                if (item[key].match(/\.(mp4|webm|ogg|mov|jpg|jpeg|png|gif|webp)/i)) {
                    return item[key];
                }
            }
        }
        return "";
    };

    const modalContent = (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.85)', // Darker overlay
            backdropFilter: 'blur(5px)',
            zIndex: 999999,
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            padding: '16px'
        }}>
            <div style={{
                backgroundColor: '#f8fafc',
                width: '100%', maxWidth: '1000px', maxHeight: '90vh',
                borderRadius: '16px', display: 'flex', flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)', overflow: 'hidden'
            }}>
                
                {/* Header */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '20px 24px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff'
                }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', textTransform: 'capitalize', color: '#0f172a' }}>
                            {type} Gallery
                        </h2>
                        <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
                            Review and play all uploaded {type}
                        </p>
                    </div>
                    <button onClick={onClose} style={{ 
                        background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '40px', height: '40px',
                        fontSize: '1.25rem', cursor: 'pointer', color: '#334155', fontWeight: 'bold',
                        display: 'flex', justifyContent: 'center', alignItems: 'center'
                    }}>
                        &times;
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', color: '#3b82f6' }}>
                            <svg style={{ width: '40px', height: '40px', animation: 'spin 1s linear infinite', marginBottom: '16px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span style={{ fontWeight: '600' }}>Loading {type}...</span>
                        </div>
                    ) : data.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
                            <p style={{ fontSize: '3rem', margin: '0 0 16px 0' }}>📭</p>
                            <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No {type} found.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                            {data.map((item, index) => {
                                const mediaUrl = extractMediaUrl(item);
                                const isVideo = checkIsVideo(mediaUrl);
                                
                                // Title/Description extractor
                                const description = item.content || item.caption || item.text || item.description || item.type || "No description provided";

                                return (
                                    <div key={index} style={{ 
                                        backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', 
                                        overflow: 'hidden', display: 'flex', flexDirection: 'column',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                                    }}>
                                        
                                        {/* Media Section */}
                                        <div style={{ 
                                            height: '260px', backgroundColor: '#0f172a', position: 'relative', 
                                            display: 'flex', justifyContent: 'center', alignItems: 'center' 
                                        }}>
                                            {mediaUrl ? (
                                                isVideo ? (
                                                    <video 
                                                        src={mediaUrl} 
                                                        controls 
                                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                    />
                                                ) : (
                                                    <img 
                                                        src={mediaUrl} 
                                                        alt="Content" 
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        onError={(e) => { 
                                                            (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/0f172a/ffffff?text=Image+Not+Found'; 
                                                        }}
                                                    />
                                                )
                                            ) : (
                                                <div style={{ color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                    <svg style={{ width: '40px', height: '40px', marginBottom: '12px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                                    <span style={{ fontSize: '0.85rem' }}>No Media Attached</span>
                                                </div>
                                            )}
                                            
                                            {/* ID Badge */}
                                            <div style={{ 
                                                position: 'absolute', top: '12px', left: '12px', 
                                                backgroundColor: 'rgba(0,0,0,0.75)', color: 'white', 
                                                padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold',
                                                backdropFilter: 'blur(4px)'
                                            }}>
                                                ID: #{item.id}
                                            </div>
                                        </div>

                                        {/* Text Section */}
                                        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <p style={{ margin: '0 0 16px 0', color: '#1e293b', fontSize: '0.95rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: '1.5' }}>
                                                {description}
                                            </p>
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                                                <span style={{ fontWeight: '600' }}>User: {item.user_id || "Unknown"}</span>
                                                <span>{item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "N/A"}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', textAlign: 'right', backgroundColor: '#ffffff' }}>
                    <button onClick={onClose} style={{ 
                        padding: '10px 24px', backgroundColor: '#0f172a', color: '#ffffff', 
                        border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
                        fontSize: '0.95rem', transition: 'background 0.2s'
                    }}>
                        Close Gallery
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default ContentModal;
import React, { useState } from 'react';
import api from '../api';

interface ShareModalProps {
    noteId: number;
    isOpen: boolean;
    onClose: () => void;
    isPublic: boolean;
    onPublicToggle: (isPublic: boolean) => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ noteId, isOpen, onClose, isPublic, onPublicToggle }) => {
    const [email, setEmail] = useState('');
    const [msg, setMsg] = useState('');

    if (!isOpen) return null;

    const handleAddCollaborator = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/notes/${noteId}/collaborators`, { email });
            setMsg(`Added ${email}`);
            setEmail('');
            setTimeout(() => setMsg(''), 3000);
        } catch (error: any) {
            setMsg(error.response?.data?.error || 'Failed to add');
        }
    };

    const copyPublicLink = () => {
        const url = `${window.location.origin}/public/${noteId}`;
        navigator.clipboard.writeText(url);
        setMsg('Link copied!');
        setTimeout(() => setMsg(''), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Share Note</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <div className="mb-6">
                    <h4 className="font-semibold mb-2">Public Access</h4>
                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <span className="text-sm text-gray-600">
                            {isPublic ? 'Anyone with link can view' : 'Only collaborators can access'}
                        </span>
                        {isPublic && <button onClick={copyPublicLink} className="text-blue-500 text-sm hover:underline">Copy Link</button>}
                    </div>
                </div>

                <div className="mb-6">
                    <h4 className="font-semibold mb-2">Collaborators</h4>
                    <form onSubmit={handleAddCollaborator} className="flex gap-2">
                        <input
                            type="email"
                            placeholder="User email"
                            className="flex-1 p-2 border rounded text-sm"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button type="submit" className="bg-primary text-white px-3 py-1 rounded hover:bg-blue-600">Add</button>
                    </form>
                </div>

                {msg && <p className="text-center text-sm text-green-600 font-medium">{msg}</p>}
            </div>
        </div>
    );
};

export default ShareModal;

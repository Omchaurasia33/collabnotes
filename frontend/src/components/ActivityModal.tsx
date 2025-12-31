import React, { useEffect, useState } from 'react';
import api from '../api';

interface ActivityLog {
    id: number;
    action: string;
    details: string;
    createdAt: string;
    user: {
        username: string;
    };
}

interface ActivityModalProps {
    noteId: number;
    isOpen: boolean;
    onClose: () => void;
}

const ActivityModal: React.FC<ActivityModalProps> = ({ noteId, isOpen, onClose }) => {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchLogs();
        }
    }, [isOpen, noteId]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/notes/${noteId}/activity`);
            setLogs(res.data);
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-96 shadow-xl max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Activity History</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? <p className="text-center py-4">Loading...</p> : (
                        <ul className="space-y-3">
                            {logs.map((log) => (
                                <li key={log.id} className="text-sm border-b pb-2">
                                    <div className="flex justify-between font-semibold text-gray-700">
                                        <span>{log.user.username}</span>
                                        <span className="text-xs text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
                                    </div>
                                    <p className="text-gray-600 mt-1">{log.details || log.action}</p>
                                </li>
                            ))}
                            {logs.length === 0 && <p className="text-gray-500 text-center">No activity recorded.</p>}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ActivityModal;

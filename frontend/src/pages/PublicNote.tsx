import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

const PublicNote: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [note, setNote] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPublicNote = async () => {
            try {
                // We might need a specific public endpoint or update getNote to allow unauth
                // For now, assuming standard getNote handles public check
                // We need an axios instance WITHOUT auth header for strict testing, 
                // but our api interceptor just adds token if present. 
                // If user is not logged in, no token sent.
                const res = await api.get(`/notes/${id}`);
                setNote(res.data);
            } catch (err: any) {
                setError('Note not found or private');
            } finally {
                setLoading(false);
            }
        };
        fetchPublicNote();
    }, [id]);

    if (loading) return <div className="text-center p-10">Loading...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex justify-center p-8">
            <div className="max-w-4xl w-full bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-4xl font-bold font-headline mb-4">{note.title}</h1>
                <div className="text-sm text-gray-500 mb-8 border-b pb-4">
                    By {note.owner.username} • {new Date(note.updatedAt).toLocaleDateString()}
                </div>
                <div className="font-body text-lg leading-relaxed whitespace-pre-wrap">
                    {note.content}
                </div>
            </div>
        </div>
    );
}

export default PublicNote;

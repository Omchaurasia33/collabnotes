import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { socket } from '../socket';
import ShareModal from '../components/ShareModal';
import ActivityModal from '../components/ActivityModal';

const Editor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showShare, setShowShare] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    useEffect(() => {
        socket.connect();

        if (id) {
            fetchNote();
            socket.emit('join-note', id);

            socket.on('note-updated', (data: any) => {
                // Only update if content is different to avoid cursor jumps/loops
                // For a real prod app, use OT/CRDTs like Yjs. 
                // Here we just simple replace if cleaner.
                if (data.title) setTitle(data.title);
                if (data.content) setContent(data.content);
            });
        }

        return () => {
            if (id) socket.emit('leave-note', id);
            socket.off('note-updated');
            socket.disconnect();
        };
    }, [id]);

    const fetchNote = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/notes/${id}`);
            setTitle(res.data.title);
            setContent(res.data.content);
            setIsPublic(res.data.isPublic);
        } catch (error) {
            console.error('Error fetching note:', error);
            alert('Failed to load note');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (id) {
                await api.put(`/notes/${id}`, { title, content, isPublic });
            } else {
                await api.post('/notes', { title, content, isPublic });
            }
            navigate('/');
        } catch (error) {
            console.error('Error saving note:', error);
            alert('Failed to save note');
        }
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newContent = e.target.value;
        setContent(newContent);
        if (id) {
            socket.emit('update-note', { noteId: id, content: newContent });
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        setTitle(newTitle);
        if (id) {
            socket.emit('update-note', { noteId: id, title: newTitle });
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold font-headline">{id ? 'Edit Note' : 'New Note'}</h1>
                <button
                    onClick={() => navigate('/')}
                    className="text-gray-600 hover:text-gray-800"
                >
                    Cancel
                </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                <div>
                    <input
                        type="text"
                        placeholder="Note Title"
                        value={title}
                        onChange={handleTitleChange}
                        className="w-full text-3xl font-bold p-2 border-b-2 border-transparent focus:border-primary focus:outline-none bg-transparent"
                        required
                    />
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="isPublic"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                        className="w-4 h-4 text-primary"
                    />
                    <label htmlFor="isPublic" className="text-gray-700">Public Note</label>

                    <button
                        type="button"
                        onClick={() => setShowShare(true)}
                        className="ml-4 bg-gray-200 px-3 py-1 rounded text-sm hover:bg-gray-300"
                    >
                        Share
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowHistory(true)}
                        className="ml-2 bg-gray-200 px-3 py-1 rounded text-sm hover:bg-gray-300"
                    >
                        History
                    </button>
                </div>

                <div>
                    <textarea
                        placeholder="Start typing your note here..."
                        value={content}
                        onChange={handleContentChange}
                        className="w-full h-96 p-4 border rounded-lg focus:border-primary focus:outline-none resize-none font-body text-lg leading-relaxed"
                        required
                    />
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        className="bg-primary text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-600 transition shadow-lg"
                    >
                        Save Note
                    </button>
                </div>
            </form>

            {id && (
                <ShareModal
                    noteId={Number(id)}
                    isOpen={showShare}
                    onClose={() => setShowShare(false)}
                    isPublic={isPublic}
                    onPublicToggle={setIsPublic}
                />
            )}

            {id && (
                <ActivityModal
                    noteId={Number(id)}
                    isOpen={showHistory}
                    onClose={() => setShowHistory(false)}
                />
            )}
        </div>
    );
};

export default Editor;

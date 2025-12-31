import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

interface Note {
    id: number;
    title: string;
    content: string;
    updatedAt: string;
    owner: {
        username: string;
    };
}

const Dashboard: React.FC = () => {
    const [notes, setNotes] = useState<Note[]>([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchNotes();
    }, [search]);

    const fetchNotes = async () => {
        try {
            const query = search ? `?search=${search}` : '';
            const res = await api.get(`/notes${query}`);
            setNotes(res.data);
        } catch (error) {
            console.error('Error fetching notes:', error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this note?')) return;
        try {
            await api.delete(`/notes/${id}`);
            setNotes(notes.filter(n => n.id !== id));
        } catch (error) {
            console.error('Error deleting note:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">My Notes</h1>
                <div className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Search notes..."
                        className="p-2 border rounded-lg focus:outline-none focus:border-primary w-64"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Link
                        to="/notes/new"
                        className="bg-accent text-white px-6 py-2 rounded shadow hover:bg-orange-400 transition flex items-center"
                    >
                        + New Note
                    </Link>
                </div>
            </div>

            {notes.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    <p className="text-xl">You don't have any notes yet.</p>
                    <Link to="/notes/new" className="text-primary mt-2 inline-block">Create one now</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {notes.map((note) => (
                        <div key={note.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition border border-gray-100">
                            <h3 className="text-xl font-bold mb-2 text-gray-800 truncate">{note.title}</h3>
                            <p className="text-gray-600 mb-4 line-clamp-3 text-sm h-16">{note.content}</p>
                            <div className="flex justify-between items-center text-sm text-gray-500">
                                <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                                <div className="flex gap-2">
                                    <Link to={`/notes/${note.id}`} className="text-blue-500 hover:underline">Edit</Link>
                                    <button onClick={() => handleDelete(note.id)} className="text-red-400 hover:text-red-600">Delete</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;

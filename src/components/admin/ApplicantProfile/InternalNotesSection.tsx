import React, { useState, useEffect } from 'react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useAuthStore } from '../../../stores/authStore';

interface InternalNote {
  id: string;
  applicantId: string;
  content: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  isPrivate: boolean;
}

interface InternalNotesSectionProps {
  applicantId: string;
}

export const InternalNotesSection: React.FC<InternalNotesSectionProps> = ({ applicantId }) => {
  const { user } = useAuthStore();
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load notes from localStorage
  useEffect(() => {
    const loadNotes = () => {
      try {
        const storedNotes = localStorage.getItem(`internal_notes_${applicantId}`);
        if (storedNotes) {
          const parsedNotes = JSON.parse(storedNotes);
          setNotes(parsedNotes);
        }
      } catch (error) {
        console.error('Error loading notes:', error);
      }
    };

    loadNotes();
  }, [applicantId]);

  // Save notes to localStorage
  const saveNotes = (updatedNotes: InternalNote[]) => {
    try {
      localStorage.setItem(`internal_notes_${applicantId}`, JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !user) return;

    setIsLoading(true);

    try {
      const note: InternalNote = {
        id: Math.random().toString(36).substring(2, 11),
        applicantId,
        content: newNote.trim(),
        createdBy: user.id,
        createdByName: `${user.firstName} ${user.lastName}`,
        createdAt: new Date().toISOString(),
        isPrivate
      };

      const updatedNotes = [note, ...notes];
      saveNotes(updatedNotes);
      
      setNewNote('');
      setIsPrivate(false);
    } catch (error) {
      console.error('Error adding note:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = (noteId: string) => {
    const updatedNotes = notes.filter(note => note.id !== noteId);
    saveNotes(updatedNotes);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter notes based on user role and privacy
  const visibleNotes = notes.filter(note => {
    if (!note.isPrivate) return true;
    if (user?.role === 'Admin') return true;
    return note.createdBy === user?.id;
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Notas Internas
        </h2>
        <div className="text-sm text-gray-600">
          {visibleNotes.length} nota{visibleNotes.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Add new note */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="space-y-3">
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Añadir una nota interna sobre este aplicante..."
          />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="private-note"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="private-note" className="text-sm text-gray-700">
                Nota privada (solo visible para mí y administradores)
              </label>
            </div>
            
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddNote}
              disabled={!newNote.trim() || isLoading}
            >
              {isLoading ? 'Guardando...' : 'Añadir nota'}
            </Button>
          </div>
        </div>
      </div>

      {/* Notes list */}
      {visibleNotes.length === 0 ? (
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay notas</h3>
          <p className="mt-1 text-sm text-gray-500">
            Añade la primera nota interna sobre este aplicante.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleNotes.map((note) => (
            <div
              key={note.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      {note.createdByName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDate(note.createdAt)}
                    </span>
                    {note.isPrivate && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Privada
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
                
                {(note.createdBy === user?.id || user?.role === 'Admin') && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDeleteNote(note.id)}
                    className="ml-4 text-red-600 hover:text-red-700"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
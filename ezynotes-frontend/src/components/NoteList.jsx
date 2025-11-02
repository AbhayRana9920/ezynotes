import { useState, useEffect } from 'react';
import noteService from '../services/noteService';

const NoteList = ({ subjectId }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        const data = await noteService.getNotesBySubjectId(subjectId);
        setNotes(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching notes:', err);
        setError('Failed to load notes. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [subjectId]);

  const handleDownload = (fileUrl) => {
    noteService.downloadNote(fileUrl);
  };

  if (loading) {
    return <div className="text-center py-4">Loading notes...</div>;
  }

  if (error) {
    return <div className="text-center py-4 text-red-500">{error}</div>;
  }

  if (notes.length === 0) {
    return <div className="text-center py-4 text-gray-500">No notes available for this subject.</div>;
  }

  return (
    <div className="space-y-3">
      {notes.map((note) => (
        <div key={note.id} className="bg-gray-100 p-3 rounded-md flex justify-between items-center">
          <span className="font-medium">{note.unitName}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDownload(note.fileUrl);
            }}
            className="btn btn-primary text-xs"
          >
            Download
          </button>
        </div>
      ))}
    </div>
  );
};

export default NoteList; 
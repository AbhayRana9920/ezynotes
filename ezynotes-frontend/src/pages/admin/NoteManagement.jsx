import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import authService from '../../services/authService';
import noteService from '../../services/noteService';
import subjectService from '../../services/subjectService';

const NoteManagement = () => {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create'); // 'create' or 'edit'
  const [currentNote, setCurrentNote] = useState({ 
    id: null, 
    unitName: '', 
    subjectId: '',
    file: null
  });
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      navigate('/admin');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch notes and subjects in parallel
        const [notesData, subjectsData] = await Promise.all([
          noteService.getAllNotes(),
          subjectService.getAllSubjects()
        ]);
        
        setNotes(notesData);
        setSubjects(subjectsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const resetForm = () => {
    setCurrentNote({ id: null, unitName: '', subjectId: '', file: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFormMode('create');
    setShowForm(false);
  };

  const handleCreateClick = () => {
    resetForm();
    setFormMode('create');
    setShowForm(true);
  };

  const handleEditClick = (note) => {
    setCurrentNote({
      id: note.id,
      unitName: note.unitName,
      subjectId: note.subjectId,
      file: null
    });
    setFormMode('edit');
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }
    
    try {
      await noteService.deleteNote(id);
      setNotes(notes.filter(note => note.id !== id));
    } catch (err) {
      console.error('Error deleting note:', err);
      alert('Failed to delete note. Please try again later.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentNote({ ...currentNote, [name]: value });
  };

  const handleFileChange = (e) => {
    setCurrentNote({ ...currentNote, file: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentNote.unitName || !currentNote.subjectId) {
      alert('Please fill in all required fields.');
      return;
    }

    if (formMode === 'create' && !currentNote.file) {
      alert('Please select a PDF file to upload.');
      return;
    }
    
    try {
      if (formMode === 'create') {
        const newNote = await noteService.uploadNote(
          currentNote.unitName, 
          currentNote.subjectId, 
          currentNote.file
        );
        setNotes([...notes, newNote]);
      } else {
        const updatedNote = await noteService.updateNote(
          currentNote.id, 
          currentNote.unitName, 
          currentNote.subjectId, 
          currentNote.file
        );
        setNotes(notes.map(note => 
          note.id === currentNote.id ? updatedNote : note
        ));
      }
      
      resetForm();
    } catch (err) {
      console.error('Error saving note:', err);
      alert('Failed to save note. Please try again later.');
    }
  };

  const getSubjectName = (subjectId) => {
    const subject = subjects.find(s => s.id === subjectId);
    return subject ? subject.name : 'Unknown Subject';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header isAdmin={true} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Note Management</h1>
          <button 
            onClick={handleCreateClick}
            className="btn btn-primary"
          >
            Upload New Note
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {formMode === 'create' ? 'Upload New Note' : 'Edit Note'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="unitName" className="block text-gray-700 text-sm font-bold mb-2">
                    Unit Name *
                  </label>
                  <input
                    type="text"
                    id="unitName"
                    name="unitName"
                    value={currentNote.unitName}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g. Unit 2: Normalization"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="subjectId" className="block text-gray-700 text-sm font-bold mb-2">
                    Subject *
                  </label>
                  <select
                    id="subjectId"
                    name="subjectId"
                    value={currentNote.subjectId}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  >
                    <option value="">Select a subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name} ({subject.semester})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="mb-4">
                <label htmlFor="file" className="block text-gray-700 text-sm font-bold mb-2">
                  PDF File {formMode === 'create' ? '*' : '(Leave empty to keep current file)'}
                </label>
                <input
                  type="file"
                  id="file"
                  name="file"
                  onChange={handleFileChange}
                  className="form-input"
                  accept=".pdf"
                  ref={fileInputRef}
                  required={formMode === 'create'}
                />
                <p className="text-xs text-gray-500 mt-1">Only PDF files are supported. Maximum size: 500MB.</p>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {formMode === 'create' ? 'Upload Note' : 'Update Note'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-10">
            <p className="text-lg text-gray-600">Loading notes...</p>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-lg text-red-500">{error}</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Uploaded At
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {notes.length > 0 ? (
                  notes.map((note) => (
                    <tr key={note.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{note.unitName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{note.subjectName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(note.uploadedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => noteService.downloadNote(note.fileUrl)}
                          className="text-green-600 hover:text-green-900 mr-3"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleEditClick(note)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(note.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                      No notes available. Upload one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default NoteManagement; 
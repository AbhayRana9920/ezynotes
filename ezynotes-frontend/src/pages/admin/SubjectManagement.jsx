import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import authService from '../../services/authService';
import subjectService from '../../services/subjectService';

const SubjectManagement = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create'); // 'create' or 'edit'
  const [currentSubject, setCurrentSubject] = useState({ id: null, name: '', semester: '' });
  
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      navigate('/admin');
      return;
    }

    fetchSubjects();
  }, [navigate]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const data = await subjectService.getAllSubjects();
      setSubjects(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching subjects:', err);
      setError('Failed to load subjects. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentSubject({ id: null, name: '', semester: '' });
    setFormMode('create');
    setShowForm(false);
  };

  const handleCreateClick = () => {
    resetForm();
    setFormMode('create');
    setShowForm(true);
  };

  const handleEditClick = (subject) => {
    setCurrentSubject({
      id: subject.id,
      name: subject.name,
      semester: subject.semester
    });
    setFormMode('edit');
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject? This will also delete all associated notes.')) {
      return;
    }
    
    try {
      await subjectService.deleteSubject(id);
      setSubjects(subjects.filter(subject => subject.id !== id));
    } catch (err) {
      console.error('Error deleting subject:', err);
      alert('Failed to delete subject. Please try again later.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentSubject({ ...currentSubject, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentSubject.name || !currentSubject.semester) {
      alert('Please fill in all fields.');
      return;
    }
    
    try {
      if (formMode === 'create') {
        const newSubject = await subjectService.createSubject(currentSubject);
        setSubjects([...subjects, newSubject]);
      } else {
        const updatedSubject = await subjectService.updateSubject(currentSubject.id, currentSubject);
        setSubjects(subjects.map(subject => 
          subject.id === currentSubject.id ? updatedSubject : subject
        ));
      }
      
      resetForm();
    } catch (err) {
      console.error('Error saving subject:', err);
      alert('Failed to save subject. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header isAdmin={true} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Subject Management</h1>
          <button 
            onClick={handleCreateClick}
            className="btn btn-primary"
          >
            Add New Subject
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {formMode === 'create' ? 'Create New Subject' : 'Edit Subject'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={currentSubject.name}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Enter subject name"
                  />
                </div>
                
                <div>
                  <label htmlFor="semester" className="block text-gray-700 text-sm font-bold mb-2">
                    Semester
                  </label>
                  <input
                    type="text"
                    id="semester"
                    name="semester"
                    value={currentSubject.semester}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g. Semester 3"
                  />
                </div>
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
                  {formMode === 'create' ? 'Create Subject' : 'Update Subject'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-10">
            <p className="text-lg text-gray-600">Loading subjects...</p>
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
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Semester
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subjects.length > 0 ? (
                  subjects.map((subject) => (
                    <tr key={subject.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{subject.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{subject.semester}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEditClick(subject)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(subject.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500">
                      No subjects available. Create one to get started.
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

export default SubjectManagement; 
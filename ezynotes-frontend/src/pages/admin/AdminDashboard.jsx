import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import authService from '../../services/authService';
import subjectService from '../../services/subjectService';
import noteService from '../../services/noteService';

const AdminDashboard = () => {
  const [subjectCount, setSubjectCount] = useState(0);
  const [noteCount, setNoteCount] = useState(0);
  const [loading, setLoading] = useState(true);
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
        
        // Fetch subjects and notes
        const subjects = await subjectService.getAllSubjects();
        const notes = await noteService.getAllNotes();
        
        setSubjectCount(subjects.length);
        setNoteCount(notes.length);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    authService.logout();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header isAdmin={true} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <button 
            onClick={handleLogout}
            className="btn btn-danger"
          >
            Logout
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <p className="text-lg text-gray-600">Loading dashboard data...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Overview</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-600 mb-1">Total Subjects</p>
                    <p className="text-3xl font-bold">{subjectCount}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-green-600 mb-1">Total Notes</p>
                    <p className="text-3xl font-bold">{noteCount}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 gap-3">
                  <Link to="/admin/subjects" className="btn btn-primary flex items-center justify-center">
                    Manage Subjects
                  </Link>
                  <Link to="/admin/notes" className="btn btn-primary flex items-center justify-center">
                    Manage Notes
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default AdminDashboard; 
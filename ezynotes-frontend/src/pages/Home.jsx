import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SubjectCard from '../components/SubjectCard';
import subjectService from '../services/subjectService';

const Home = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSubjectId, setExpandedSubjectId] = useState(null);

  useEffect(() => {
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

    fetchSubjects();
  }, []);

  const handleSubjectClick = (subjectId) => {
    setExpandedSubjectId(prevId => prevId === subjectId ? null : subjectId);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            EzyNotes – Download Study Materials
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Access study notes and materials for college subjects. Click on a subject to view and download notes.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <p className="text-lg text-gray-600">Loading subjects...</p>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-lg text-red-500">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.length > 0 ? (
              subjects.map((subject) => (
                <SubjectCard 
                  key={`subject-${subject.id}`} 
                  subject={subject} 
                  isExpanded={expandedSubjectId === subject.id}
                  onToggle={() => handleSubjectClick(subject.id)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-10">
                <p className="text-lg text-gray-600">No subjects available.</p>
              </div>
            )}
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Home; 
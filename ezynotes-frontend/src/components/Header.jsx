import { Link, useLocation } from 'react-router-dom';

const Header = ({ isAdmin = false }) => {
  const location = useLocation();
  
  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.location.reload();
    }
  };
  
  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center mb-4 md:mb-0">
          <Link to="/" className="text-2xl font-bold" onClick={handleHomeClick}>
            EzyNotes
          </Link>
        </div>
        
        <nav>
          <ul className="flex space-x-6">
            {isAdmin ? (
              // Admin Navigation
              <>
                <li>
                  <Link 
                    to="/admin/dashboard" 
                    className={`hover:text-blue-200 ${location.pathname === '/admin/dashboard' ? 'font-bold' : ''}`}
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/subjects" 
                    className={`hover:text-blue-200 ${location.pathname === '/admin/subjects' ? 'font-bold' : ''}`}
                  >
                    Subjects
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/notes" 
                    className={`hover:text-blue-200 ${location.pathname === '/admin/notes' ? 'font-bold' : ''}`}
                  >
                    Notes
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/" 
                    className="hover:text-blue-200"
                  >
                    Visit Site
                  </Link>
                </li>
              </>
            ) : (
              // Public Navigation
              <>
                <li>
                  <a 
                    href="/"
                    onClick={handleHomeClick}
                    className={`hover:text-blue-200 ${location.pathname === '/' ? 'font-bold' : ''}`}
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a 
                    href="https://aktu.ac.in/syllabus.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-blue-200"
                  >
                    Syllabus
                  </a>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header; 
import NoteList from './NoteList';

const SubjectCard = ({ subject, isExpanded, onToggle }) => {
  const handleClick = (e) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <div 
      className={`card p-4 cursor-pointer transition-all duration-200 ${isExpanded ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:bg-gray-50'}`} 
      onClick={handleClick}
    >
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{subject.name}</h3>
        <div className="flex items-center">
          <span className="text-sm text-gray-500 mr-2">{subject.semester}</span>
          <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/>
            </svg>
          </span>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <h4 className="text-md font-medium text-gray-700 mb-2">Notes:</h4>
          <NoteList subjectId={subject.id} />
        </div>
      )}
    </div>
  );
};

export default SubjectCard; 
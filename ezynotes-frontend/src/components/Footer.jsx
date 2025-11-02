const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-800 text-white py-6 mt-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h3 className="text-xl font-bold">EzyNotes</h3>
            <p className="text-gray-400 mt-1">Download Study Materials for College Students</p>
          </div>
          
          <div className="text-gray-400">
            &copy; {currentYear} EzyNotes. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 
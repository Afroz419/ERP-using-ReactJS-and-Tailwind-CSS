export const Navigation = ({ currentPage, setCurrentPage }) => {
  const pages = ['Dashboard', 'Add Customer', 'Customer List'];
  
  return (
    <nav className="border-b-4 border-black bg-white">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-black tracking-tighter">SIMPLE CRM</h1>
          <div className="flex gap-2">
            {pages.map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-6 py-3 font-bold text-sm tracking-wide transition-all duration-200 border-2 border-black ${
                  currentPage === page
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-gray-100'
                }`}
              >
                {page.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
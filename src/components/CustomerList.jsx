// Customer List Page


export const CustomerList = () => {
  const { customers, deleteCustomer } = useCRM();

  const getEngagementLabel = (visits) => {
    if (visits === 1) return { label: 'Low', color: 'bg-red-500' };
    if (visits >= 2 && visits <= 3) return { label: 'Medium', color: 'bg-yellow-500' };
    return { label: 'High', color: 'bg-green-500' };
  };

  const getSatisfactionLabel = (rating) => {
    if (rating <= 2) return { label: 'Poor', color: 'bg-red-600' };
    if (rating === 3) return { label: 'Neutral', color: 'bg-gray-500' };
    return { label: 'Satisfied', color: 'bg-green-600' };
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tight">ALL CUSTOMERS ({customers.length})</h2>
      </div>

      {customers.length === 0 ? (
        <div className="border-4 border-black bg-gray-50 p-12 text-center">
          <p className="text-2xl font-black mb-2">NO CUSTOMERS YET</p>
          <p className="text-gray-600 font-medium">Start adding customers to build your database</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {customers.map((customer) => {
            const engagement = getEngagementLabel(customer.visits);
            const satisfaction = getSatisfactionLabel(customer.feedbackRating);
            
            return (
              <div
                key={customer.id}
                className="border-4 border-black bg-white p-6 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-2xl font-black mb-2">{customer.name}</h3>
                    <p className="text-gray-600 font-medium mb-4">{customer.email}</p>
                    
                    <div className="flex flex-wrap gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold tracking-wider text-gray-500">VISITS:</span>
                        <span className="font-black">{customer.visits}</span>
                        <span className={`${engagement.color} text-white px-3 py-1 text-xs font-bold`}>
                          {engagement.label}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold tracking-wider text-gray-500">RATING:</span>
                        <span className="font-black">{customer.feedbackRating}/5</span>
                        <span className={`${satisfaction.color} text-white px-3 py-1 text-xs font-bold`}>
                          {satisfaction.label}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold tracking-wider text-gray-500">ADDED:</span>
                        <span className="font-medium">
                          {new Date(customer.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this customer?')) {
                        deleteCustomer(customer.id);
                      }
                    }}
                    className="bg-red-500 text-white px-4 py-2 text-sm font-bold border-2 border-black hover:bg-red-600 transition-colors"
                  >
                    DELETE
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
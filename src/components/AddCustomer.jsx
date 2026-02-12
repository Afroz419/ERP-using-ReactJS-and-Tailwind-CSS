// Add Customer Page

export const AddCustomer = ({ setCurrentPage }) => {
  const { addCustomer } = useCRM();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    visits: 1,
    feedbackRating: 5,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    addCustomer({
      ...formData,
      visits: parseInt(formData.visits),
      feedbackRating: parseInt(formData.feedbackRating),
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', visits: 1, feedbackRating: 5 });
    }, 2000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24">
        <div className="border-4 border-black bg-green-400 p-12 text-center animate-bounce">
          <p className="text-4xl font-black">✓ CUSTOMER ADDED!</p>
          <p className="text-lg font-bold mt-4">Dashboard is updating...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="border-4 border-black bg-white p-8">
        <h2 className="text-3xl font-black mb-8 tracking-tight">ADD NEW CUSTOMER</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-bold tracking-wider mb-2">
              CUSTOMER NAME *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border-2 border-black px-4 py-3 text-lg font-medium focus:outline-none focus:ring-4 focus:ring-yellow-300"
              placeholder="John Doe"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-bold tracking-wider mb-2">
              EMAIL ADDRESS *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border-2 border-black px-4 py-3 text-lg font-medium focus:outline-none focus:ring-4 focus:ring-yellow-300"
              placeholder="john@example.com"
            />
          </div>

          {/* Visits */}
          <div>
            <label className="block text-sm font-bold tracking-wider mb-2">
              NUMBER OF VISITS *
            </label>
            <input
              type="number"
              name="visits"
              value={formData.visits}
              onChange={handleChange}
              min="1"
              max="100"
              required
              className="w-full border-2 border-black px-4 py-3 text-lg font-medium focus:outline-none focus:ring-4 focus:ring-yellow-300"
            />
            <p className="text-xs text-gray-600 mt-2 font-medium">
              Low: 1 | Medium: 2-3 | High: 4+
            </p>
          </div>

          {/* Feedback Rating */}
          <div>
            <label className="block text-sm font-bold tracking-wider mb-2">
              FEEDBACK RATING: {formData.feedbackRating}
            </label>
            <input
              type="range"
              name="feedbackRating"
              value={formData.feedbackRating}
              onChange={handleChange}
              min="1"
              max="5"
              className="w-full h-3 bg-gray-200 border-2 border-black appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #EF4444 0%, #F59E0B 50%, #10B981 100%)`
              }}
            />
            <div className="flex justify-between text-xs font-bold mt-2">
              <span>1 - Poor</span>
              <span>3 - Neutral</span>
              <span>5 - Satisfied</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-black text-white py-4 text-lg font-black tracking-wider border-4 border-black hover:bg-yellow-400 hover:text-black transition-all duration-300 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
          >
            ADD CUSTOMER
          </button>
        </form>
      </div>
    </div>
  );
};
import { Phone, Mail, MapPin } from "lucide-react";
import { useState } from "react";

export default function TourConsultationSection() {
  // State for form data
  const [formData, setFormData] = useState({
    fullName: "",
    emailAddress: "",
    phoneNumber: "",
    inquirySource: "website",
    budget_range: "",
    timeline: "",
    additionalNotes: "",
    interest: ""
  });

  // State for loading and response
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });

  // Handle input changes
  const handleChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    
    // Validation
    if (!formData.fullName || !formData.emailAddress || !formData.phoneNumber || !formData.interest || !formData.additionalNotes) {
      setSubmitStatus({ type: "error", message: "Please fill in all required fields (*)" });
      setTimeout(() => setSubmitStatus({ type: "", message: "" }), 5000);
      return;
    }

    setIsLoading(true);
    setSubmitStatus({ type: "", message: "" });

    try {
      const response = await fetch("https://crm-klar.com/api/v1/lead/capture", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          emailAddress: formData.emailAddress,
          phoneNumber: formData.phoneNumber,
          inquirySource: formData.inquirySource,
          budget_range: formData.budget_range,
          timeline: formData.timeline,
          additionalNotes: formData.additionalNotes,
          interest: formData.interest
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({ type: "success", message: "Request submitted successfully! Our curator will contact you soon." });
        // Reset form on success
        setFormData({
          fullName: "",
          emailAddress: "",
          phoneNumber: "",
          inquirySource: "website",
          budget_range: "",
          timeline: "",
          additionalNotes: "",
          interest: ""
        });
      } else {
        setSubmitStatus({ type: "error", message: data.message || "Failed to submit request. Please try again." });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitStatus({ type: "error", message: "Network error. Please check your connection and try again." });
    } finally {
      setIsLoading(false);
      setTimeout(() => setSubmitStatus({ type: "", message: "" }), 5000);
    }
  };

  return (
    <section className="bg-[#F8F8F8] py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Content */}
          <div>
            <h2 className="leading-none">
              <span
                className="block text-6xl font-light"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: '#D4AF37',
                  fill: '#D4AF37'
                }}
              >
                Your
              </span>

              <span className="block text-[#1A1F4D] text-7xl font-bold mt-2"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  lineHeight: '60px',
                  letterSpacing: '-1px'
                }}>
                Extraordinary
              </span>

              <span className="block text-[#1A1F4D] text-7xl font-bold"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  lineHeight: '60px',
                  letterSpacing: '-1px'
                }}>
                Journey
              </span>

              <span
                className="block text-6xl font-light mt-2"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: '#D4AF37',
                  fill: '#D4AF37'
                }}
              >
                Awaits
              </span>
            </h2>

            <p
              className="mt-10 max-w-xl mx-auto text-center text-[#45556C]"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: '20px',
                lineHeight: '30px'
              }}
            >
              Curated for You. Connect with our lifestyle curators to craft
              your personalized KLAR World experience. Every journey starts
              with your unique story, transforming it into luxury.
            </p>

            <div className="mt-14 space-y-8">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <Phone className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    Available upon consultation request
                  </h4>
                  <p className="text-[#45556C]">
                    24/7 Global Concierge Service
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <Mail className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    curators@klarworld.com
                  </h4>
                  <p className="text-[#45556C]">
                    Connect with our lifestyle curators
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <MapPin className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    Global Luxury Network
                  </h4>
                  <p className="text-[#45556C]">
                    Personalized experiences worldwide
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div>
            <h2
              className="mb-10 text-center"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontStyle: 'bold',
                fontSize: '40px',
                lineHeight: '60px',
                letterSpacing: '-1px',
                color: '#1A2B6B'
              }}
            >
              Begin Your Extraordinary Journey
            </h2>
            
            {/* Status Messages */}
            {submitStatus.message && (
              <div className={`mb-6 p-4 rounded-xl ${
                submitStatus.type === "success" 
                  ? "bg-green-100 text-green-800 border border-green-300" 
                  : "bg-red-100 text-red-800 border border-red-300"
              }`}>
                {submitStatus.message}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="w-full border rounded-xl p-4"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="emailAddress"
                    value={formData.emailAddress}
                    onChange={handleChange}
                    placeholder="Your@email.com"
                    className="w-full border rounded-xl p-4"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Phone *
                </label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="Phone"
                  className="w-full border rounded-xl p-4"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold mb-2">
                    Interest *
                  </label>

                  <select 
                    name="interest"
                    value={formData.interest}
                    onChange={handleChange}
                    className="w-full border rounded-xl p-4"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Luxury Travel">Luxury Travel</option>
                    <option value="Private Villas">Private Villas</option>
                    <option value="Yachts">Yachts</option>
                    <option value="Experiences">Experiences</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Budget Range
                  </label>

                  <input
                    type="text"
                    name="budget_range"
                    value={formData.budget_range}
                    onChange={handleChange}
                    placeholder="Enter budget range"
                    className="w-full border rounded-xl p-4"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Timeline
                </label>

                <input
                  type="date"
                  name="timeline"
                  value={formData.timeline}
                  onChange={handleChange}
                  className="w-full border rounded-xl p-4"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Tell us about your vision *
                </label>

                <textarea
                  rows={6}
                  name="additionalNotes"
                  value={formData.additionalNotes}
                  onChange={handleChange}
                  placeholder="Share your vision for extraordinary living..."
                  className="w-full border rounded-xl p-4 resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="text-white px-10 py-4 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(90deg, #451819 0%, #592424 100%)'
                }}
              >
                {isLoading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
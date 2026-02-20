const faqs = [
  "How do I book a flight through your website?",
  "Can I modify or cancel my flight booking?",
  "Will I receive my flight ticket immediately after booking?",
  "Are baggage charges included in the ticket price?",
  "Can I choose my seat in advance?",
  "Are hotel prices inclusive of taxes?",
  "Can I cancel or change my hotel reservation?"
];

export default function FAQSection() {
  return (
    <section className="w-full bg-white text-gray-900 py-8 md:py-10">
      <div className="page-container" style={{ maxWidth: "1440px" }}>
        <h2 className="text-2xl md:text-3xl font-semibold text-[#1a1a1a] mb-6">
          FAQs
        </h2>

        <div className="flex flex-col gap-[20px] md:gap-[24px]">
          {faqs.map((q) => (
            <div
              key={q}
              className="w-full bg-white border border-gray-200 rounded-md px-4 md:px-6 py-4 flex items-center justify-between shadow-sm hover:shadow-md transition"
            >
              <span className="text-base md:text-lg font-medium text-gray-900">
                {q}
              </span>
              <span className="text-xl md:text-2xl text-gray-500 select-none">⌄</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


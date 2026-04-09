import React from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Container
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const FaqsSection: React.FC = () => {
  const faqData = [
    {
      question: "How do I book a flight through your website?",
      answer: "To book a flight, simply enter your departure and arrival cities, select your dates, and browse through the available options. Once you find a flight that suits you, follow the on-screen instructions to complete your booking."
    },
    {
      question: "Can I modify or cancel my flight booking?",
      answer: "Yes, you can manage your booking through the 'My Trips' section. Please note that cancellation fees or fare differences may apply depending on the airline's policy."
    },
    {
      question: "Will I receive my flight ticket immediately after booking?",
      answer: "In most cases, your e-ticket will be sent to your registered email address within a few minutes of successful payment."
    },
    {
      question: "Are baggage charges included in the ticket price?",
      answer: "Baggage policies vary by airline. Some tickets include checked luggage, while others may only allow a carry-on. You can view the specific baggage allowance during the checkout process."
    },
    {
      question: "Can I choose my seat in advance?",
      answer: "Seat selection is available for most flights during the booking process or afterwards via the airline's website using your PNR number."
    }
  ];

  return (
    <section className="bg-white py-16 px-6 sm:px-12 lg:px-24">
      {/* 1. Changed maxWidth to false to let Tailwind handle the width.
          2. Added max-w-screen-2xl to match your footer's width.
          3. disableGutters ensures the padding is handled by our section classes.
      */}
      <Container maxWidth={false} disableGutters className="max-w-screen-2xl mx-auto">
        
        {/* Section Heading */}
        <h2 className="text-[#20295F] font-serif text-4xl font-bold mb-12 tracking-tight">
          FAQs
        </h2>

        {/* Accordion Group */}
        <div className="space-y-6">
          {faqData.map((faq, index) => (
            <Accordion
              key={index}
              elevation={0}
              disableGutters
              sx={{
                borderRadius: '12px !important',
                border: '1px solid #f1f5f9',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)', // Slightly softer shadow for wide screens
                '&:before': { display: 'none' },
                overflow: 'hidden',
                // Added a slight hover effect to fill the wide space
                '&:hover': {
                  borderColor: '#e2e8f0',
                  boxShadow: '0 6px 24px rgba(0, 0, 0, 0.06)',
                }
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon className="text-[#20295F]" />}
                sx={{
                  px: { xs: 2, md: 6 }, // Increased padding for wider screens
                  py: 1.5,
                  '& .MuiAccordionSummary-content': {
                    margin: '16px 0'
                  }
                }}
              >
                <Typography className="text-[#20295F] font-semibold text-lg sm:text-xl tracking-tight">
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 2, md: 6 }, pb: 4 }}>
                <Typography className="text-gray-500 text-base sm:text-lg leading-relaxed max-w-5xl">
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default FaqsSection;
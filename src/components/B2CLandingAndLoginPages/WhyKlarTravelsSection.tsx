import React from "react";
import { Typography, Container, Box } from "@mui/material";

const WhyKlarTravelsSection: React.FC = () => {
  const sections = [
    {
      title: "Why Klar Travels?",
      content:
        "Established in 2000, Klar Travels has since positioned itself as one of the leading companies, providing great offers, competitive airfares, exclusive discounts, and a seamless online booking experience to many of its customers. The experience of booking your flight tickets, hotel stay, and holiday package through our desktop site or mobile app can be done with complete ease and no hassles at all. We also deliver amazing offers, such as Instant Discounts, Fare Calendar, MyRewardsProgram, MyWallet, and many more while updating them from time to time to better suit our customers' evolving needs and demands.",
    },
    {
      title: "Booking Flights with Klar Travels",
      content:
        "At Klar Travels, you can find the best of deals and cheap air tickets to any place you want by booking your tickets on our website or app. Being India's leading website for hotel, flight, and holiday bookings, Klar Travels helps you book flight tickets that are affordable and customized to your convenience. With customer satisfaction being our ultimate goal, we also have a 24/7 dedicated helpline to cater to our customer's queries and concerns. Serving over 5 million happy customers, we at Klar Travels are glad to fulfill the dreams of folks who need a quick and easy means to find air tickets. You can get a hold of the cheapest flight of your choice today while also enjoying the other available options for your travel needs with us.",
    },
    {
      title: "Domestic Flights with Klar Travels",
      content:
        "Klar Travels is India's leading player for flight bookings. With the cheapest fare guarantee, experience great value at the lowest price. Instant notifications ensure current flight status, instant fare drops, amazing discounts, instant refunds and rebook options, price comparisons and many more interesting features.",
    },
  ];

  return (
    <Box component="section" className="bg-[#EFEFEF] py-16 px-4 md:px-8">
      <Container maxWidth="xl">
        {/* Responsive Grid: 1 column on mobile, 3 columns on large screens */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-15">
          {sections.map((section, index) => (
            <div key={index} className="flex flex-col">
              <Typography
                variant="h6"
                component="h2"
                className="text-[#1A3382] font-bold"
                sx={{
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  lineHeight: 1.2,
                  marginBottom: "13px",
                }}
              >
                {section.title}
              </Typography>
              <Typography
                variant="body2"
                className="text-[#4A4A4A] leading-relaxed text-justify"
                sx={{
                  fontSize: "0.875rem",
                  lineHeight: 1.7,
                  color: "#4A4A4A",
                }}
              >
                {section.content}
              </Typography>
            </div>
          ))}
        </div>
      </Container>
    </Box>
  );
};

export default WhyKlarTravelsSection;

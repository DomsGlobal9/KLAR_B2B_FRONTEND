import React, { useState } from "react";

/* ── Static Contact Data ── */
const contactDetails = {
    heading: "Contact us :",
    mainPhone: "+91 8099359377",
    sections: [
        {
            title: "APAC Head Office",
            content: ["Mon – Fri: 9am – 6pm AEST", "Sat: 9am – 1pm AEST"],
        },
        {
            title: "Office Visiting Hours",
            content: ["Mon – Fri: 9am – 6pm AEST by appointment"],
        },
        {
            title: "Address",
            content: ["ABIDS", "Hyderabad, Telangana St, INDIA"],
        }
    ],
};

const ContactSection: React.FC = () => {
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        destination: "",
        email: "",
        message: "",
    });

    return (
        <section className="w-full flex flex-col items-center" style={{ paddingTop: "48px", paddingBottom: "60px" }}>
            {/* Inner wrapper — centered, max-width matches Figma 1052px content */}
            <div style={{ width: "100%", maxWidth: "1052px" }}>

                {/* ── Row 1: Image + Contact Details ── */}
                <div className="flex" style={{ gap: "80px", marginBottom: "48px" }}>
                    
                    {/* Left Image */}
                    <div
                        style={{
                            width: "521px",
                            height: "679px",
                            borderRadius: "25px",
                            overflow: "hidden",
                            flexShrink: 0,
                        }}
                    >
                        <img
                            src="/Contact-US/Contact-Left.jpg"
                            alt="Contact"
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                    </div>

                    {/* Right Contact Details */}
                    <div
                        className="flex flex-col justify-center"
                        style={{ flex: 1, gap: "10.76px" }}
                    >
                        <h2
                            style={{
                                fontFamily: "'DM Sans', sans-serif",
                                fontWeight: 800,
                                fontSize: "36px",
                                color: "#0D0D2B",
                                margin: "0 0 4px 0",
                                lineHeight: 1.2,
                            }}
                        >
                            {contactDetails.heading}
                        </h2>

                        <p
                            style={{
                                fontFamily: "'DM Sans', sans-serif",
                                fontWeight: 700,
                                fontSize: "28px",
                                color: "#0D0D2B",
                                margin: "0 0 16px 0",
                                lineHeight: 1.2,
                            }}
                        >
                            {contactDetails.mainPhone}
                        </p>

                        {contactDetails.sections.map((item) => (
                            <div key={item.title} style={{ marginBottom: "8px" }}>
                                <p
                                    style={{
                                        fontFamily: "'DM Sans', sans-serif",
                                        fontWeight: 700,
                                        fontSize: "15px",
                                        color: "#0D0D2B",
                                        margin: "0 0 3px 0",
                                    }}
                                >
                                    {item.title}
                                </p>
                                <p
                                    style={{
                                        fontFamily: "'DM Sans', sans-serif",
                                        fontWeight: 400,
                                        fontSize: "14px",
                                        color: "#57534D",
                                        margin: 0,
                                        lineHeight: 1.8,
                                    }}
                                >
                                    {item.content.map((line, idx) => (
                                        <span key={idx}>
                                            {line}
                                            <br />
                                        </span>
                                    ))}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
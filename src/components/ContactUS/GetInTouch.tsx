import React, { useState } from "react";

const GetInTouch: React.FC = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        destination: "",
        subject: "",
        message: "",
    });

    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const validate = () => {
        const newErrors: any = {};

        if (!form.name.trim()) newErrors.name = "Name is required";
        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
            newErrors.email = "Invalid email format";
        }

        if (!form.phone.trim()) {
            newErrors.phone = "Phone is required";
        } else if (!/^[0-9]{7,15}$/.test(form.phone)) {
            newErrors.phone = "Invalid phone number";
        }

        if (!form.destination) newErrors.destination = "Select an experience";
        if (!form.subject.trim()) newErrors.subject = "Subject is required";
        if (!form.message.trim()) newErrors.message = "Message is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        setLoading(true);
        setSuccess(false);

        setTimeout(() => {
            setLoading(false);
            setSuccess(true);

            setForm({
                name: "",
                email: "",
                phone: "",
                destination: "",
                subject: "",
                message: "",
            });
        }, 1500);
    };

    return (
        <section className="w-full flex justify-center py-12">
            <div className="w-full max-w-[1052px] flex gap-12 items-center">

                {/* LEFT — FORM */}
                <div className="flex-1">
                    <h2 className="text-xl font-semibold text-[#0D0D2B] mb-6">
                        Get in touch
                    </h2>

                    <div className="flex flex-col gap-4">
                        {/* Name + Experience */}
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none"
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div className="flex-1">
                                <select
                                    name="destination"
                                    value={form.destination}
                                    onChange={handleChange}
                                    className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none"
                                >
                                    <option value="">What kind of Experience do you like?</option>
                                    <option value="adventure">Adventure</option>
                                    <option value="luxury">Luxury</option>
                                    <option value="family">Family</option>
                                </select>
                                {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination}</p>}
                            </div>
                        </div>

                        {/* Email + Phone */}
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <input
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none"
                                />
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>

                            <div className="flex-1">
                                <input
                                    name="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone"
                                    className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none"
                                />
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>
                        </div>

                        {/* Subject */}
                        <div>
                            <input
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                placeholder="Enter your subject"
                                className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none"
                            />
                            {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
                        </div>

                        {/* Message */}
                        <div>
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                placeholder="Enter message"
                                rows={4}
                                className="w-full bg-gray-100 rounded-lg px-4 py-3 text-sm outline-none resize-none"
                            />
                            {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
                        </div>

                        {/* Button */}
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-[#1B2A6B] text-white rounded-lg py-3 font-medium flex items-center justify-center"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                "Submit"
                            )}
                        </button>

                        {/* Success Message */}
                        {success && (
                            <p className="text-green-600 text-sm mt-2">
                                Our support team will contact you shortly.
                            </p>
                        )}
                    </div>
                </div>

                {/* RIGHT — IMAGES */}
                <div className="relative w-[320px] h-[360px]">
                    <div className="absolute top-0 left-0 w-[220px] h-[280px] rounded-full overflow-hidden">
                        <img
                            src="/Contact-US/Contact-Left.jpg"
                            alt="img1"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="absolute bottom-0 right-0 w-[200px] h-[250px] rounded-full overflow-hidden border-4 border-white shadow-lg">
                        <img
                            src="/Contact-US/Contact-Header.jpg"
                            alt="img2"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

            </div>
        </section>
    );
};

export default GetInTouch;
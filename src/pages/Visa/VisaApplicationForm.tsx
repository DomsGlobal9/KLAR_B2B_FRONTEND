import { useState } from 'react';
import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import RadioGroup from '../../components/Visa/RadioGroup';
import DateInput from '../../components/Visa/DateInput';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

import { ChevronLeft, ArrowRight, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const VisaApplicationForm = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        gender: '',
        dateOfBirth: '',
        maritalStatus: '',
        nationality: '',
        religion: '',
        countryOfBirth: '',
        placeOfBirth: '',
        motherName: '',
        fatherName: '',
        profession: '',
        passportNumber: '',
        passportIssueDate: '',
        passportExpiryDate: '',
        passportIssuePlace: '',
        contactEmail: '',
        contactPhone: '',
        addressLine1: '',
        zipCode: '',
        city: '',
        state: ''
    });

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20 relative pt-[95px]">
            <PackagesHeader activeService="visa" />

            {/* Header Bar */}
            <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
                <div className="w-full max-w-[1400px] mx-auto px-10">
                    <h1 className="text-white text-[19px] font-bold tracking-wide">Complete Visa Process Guide</h1>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="max-w-[1400px] mx-auto px-10 pt-6 pb-2">
                <div className="flex items-center gap-2 text-sm">
                    <ChevronLeft size={18} className="text-black cursor-pointer" onClick={() => navigate(-1)} />
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/')}>Home</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/visa')}>Visa</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/visa/eligibility')}>Eligibility</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/visa/documents')}>Documents</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#101828] font-medium">Forms</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={3} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Left Column: Application Form */}
                <div className="lg:col-span-2 space-y-6">

                    <h2 className="text-xl font-bold text-[#101828]">fill form</h2>

                    {/* Personal Information Section */}
                    <SectionCard title="Personal Information" subtitle="Please enter your name as mentioned in your passport">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="First Name"
                                placeholder="Enter first name"
                                value={formData.firstName}
                                onChange={(val) => handleInputChange('firstName', val)}
                                required
                            />
                            <InputField
                                label="Last Name"
                                placeholder="Enter last name"
                                value={formData.lastName}
                                onChange={(val) => handleInputChange('lastName', val)}
                                required
                            />
                        </div>

                        <RadioGroup
                            label="Gender"
                            name="gender"
                            options={[
                                { value: 'male', label: 'Male' },
                                { value: 'female', label: 'Female' }
                            ]}
                            value={formData.gender}
                            onChange={(val) => handleInputChange('gender', val)}
                            required
                        />

                        <DateInput
                            label="Date of Birth"
                            placeholder="06-10-2001"
                            value={formData.dateOfBirth}
                            onChange={(val) => handleInputChange('dateOfBirth', val)}
                            required
                        />

                        <RadioGroup
                            label="Marital Status"
                            name="maritalStatus"
                            options={[
                                { value: 'widow', label: 'Widow' },
                                { value: 'single', label: 'Single' },
                                { value: 'married', label: 'Married' },
                                { value: 'divorced', label: 'Divorced' }
                            ]}
                            value={formData.maritalStatus}
                            onChange={(val) => handleInputChange('maritalStatus', val)}
                            required
                        />

                        <InputField
                            label="Nationality"
                            placeholder="Enter nationality"
                            value={formData.nationality}
                            onChange={(val) => handleInputChange('nationality', val)}
                            required
                        />

                        <InputField
                            label="Religion"
                            placeholder="Enter religion"
                            value={formData.religion}
                            onChange={(val) => handleInputChange('religion', val)}
                            required
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="Country of Birth"
                                placeholder="Enter country"
                                value={formData.countryOfBirth}
                                onChange={(val) => handleInputChange('countryOfBirth', val)}
                                required
                            />
                            <InputField
                                label="Place of Birth"
                                placeholder="Enter place"
                                value={formData.placeOfBirth}
                                onChange={(val) => handleInputChange('placeOfBirth', val)}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="Mother's Name"
                                placeholder="Enter mother's name"
                                value={formData.motherName}
                                onChange={(val) => handleInputChange('motherName', val)}
                                required
                            />
                            <InputField
                                label="Father's Name"
                                placeholder="Enter father's name"
                                value={formData.fatherName}
                                onChange={(val) => handleInputChange('fatherName', val)}
                                required
                            />
                        </div>

                        <InputField
                            label="Profession"
                            placeholder="Enter profession"
                            value={formData.profession}
                            onChange={(val) => handleInputChange('profession', val)}
                            required
                        />
                    </SectionCard>

                    {/* Passport Information Section */}
                    <SectionCard title="Passport Information" subtitle="Enter or review your passport details">
                        <InputField
                            label="Passport Number"
                            placeholder="Enter passport number"
                            value={formData.passportNumber}
                            onChange={(val) => handleInputChange('passportNumber', val)}
                            required
                        />

                        <DateInput
                            label="Passport Issue Date"
                            placeholder="dd-mm-yyyy"
                            value={formData.passportIssueDate}
                            onChange={(val) => handleInputChange('passportIssueDate', val)}
                            required
                        />

                        <DateInput
                            label="Passport Expiry Date"
                            placeholder="dd-mm-yyyy"
                            value={formData.passportExpiryDate}
                            onChange={(val) => handleInputChange('passportExpiryDate', val)}
                            required
                        />

                        <InputField
                            label="Passport Issue Place"
                            placeholder="Enter issue place"
                            value={formData.passportIssuePlace}
                            onChange={(val) => handleInputChange('passportIssuePlace', val)}
                            required
                        />
                    </SectionCard>

                    {/* Contact Information Section */}
                    <SectionCard title="Contact Information" subtitle="Tell us how we can contact you">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="Contact Email"
                                placeholder="Enter email"
                                type="email"
                                value={formData.contactEmail}
                                onChange={(val) => handleInputChange('contactEmail', val)}
                                required
                            />
                            <InputField
                                label="Contact Phone"
                                placeholder="Enter phone number"
                                type="tel"
                                value={formData.contactPhone}
                                onChange={(val) => handleInputChange('contactPhone', val)}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="House No./ Street"
                                placeholder="Enter address"
                                value={formData.addressLine1}
                                onChange={(val) => handleInputChange('addressLine1', val)}
                                required
                            />
                            <InputField
                                label="Zip Code"
                                placeholder="Enter zip code"
                                value={formData.zipCode}
                                onChange={(val) => handleInputChange('zipCode', val)}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="City"
                                placeholder="Enter city"
                                value={formData.city}
                                onChange={(val) => handleInputChange('city', val)}
                                required
                            />
                            <InputField
                                label="State"
                                placeholder="Enter state"
                                value={formData.state}
                                onChange={(val) => handleInputChange('state', val)}
                                required
                            />
                        </div>
                    </SectionCard>

                    {/* Action Button */}
                    <div className="flex justify-center pt-4">
                        <button
                            onClick={() => navigate('/visa/appointment')}
                            disabled={Object.values(formData).some(val => val === '')}
                            className={`w-full text-white px-8 py-3.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all ${Object.values(formData).some(val => val === '')
                                ? 'bg-gray-400 cursor-not-allowed opacity-70'
                                : 'bg-[#4F8AFF] hover:bg-[#3D7FEF] shadow-lg hover:-translate-y-0.5'
                                }`}>
                            CONTINUE
                            <ArrowRight size={18} />
                        </button>
                    </div>

                </div>

                {/* Right Column: Support Card */}
                <div className="lg:col-span-1">
                    <div
                        className="bg-[#234977] rounded-[10.56px] text-white sticky top-8"
                        style={{
                            width: '365.71px',
                            maxWidth: '100%',
                            paddingTop: '18.11px',
                            paddingRight: '18.11px',
                            paddingLeft: '18.11px',
                            paddingBottom: '18.11px',
                            gap: '12.07px',
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        <div className="flex items-center gap-3">
                            <HelpCircle size={24} />
                            <h3 className="text-lg font-bold">Need Assistance?</h3>
                        </div>
                        <p className="text-sm opacity-90">
                            Our visa experts are available 24/7 to guide you through the process.
                        </p>
                        <button
                            className="w-full bg-white text-[#234977] rounded-[6.04px] font-bold text-sm hover:bg-gray-100 transition-colors"
                            style={{
                                paddingTop: '6.04px',
                                paddingRight: '12.07px',
                                paddingBottom: '6.04px',
                                paddingLeft: '12.07px'
                            }}
                        >
                            Contact Support
                        </button>
                    </div>
                </div>

            </main>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

// Section Card Component
const SectionCard = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
        <div className="mb-6">
            <h3 className="text-lg font-bold text-[#101828] mb-1">{title}</h3>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

// Input Field Component
const InputField = ({
    label,
    placeholder,
    type = "text",
    value,
    onChange,
    required
}: {
    label: string;
    placeholder: string;
    type?: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
}) => (
    <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] transition-all text-sm"
        />
    </div>
);

export default VisaApplicationForm;

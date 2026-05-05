// import { useState } from 'react';
// import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
// import Footer from '@/components/layout/Footer';
// import { ChevronLeft, HelpCircle, Check } from 'lucide-react';
// import { useNavigate, useLocation } from 'react-router-dom';

// // ─── Types ───────────────────────────────────────────────────────────────────

// interface FormData {
//   // Common
//   fullName: string;
//   mobileNumber: string;
//   email: string;
//   destinationCountry: string;
//   travelDate: string;
//   purpose: string;
  
//   // Individual/Family specific
//   currentCity?: string;
//   country?: string;
//   numAdults?: string;
//   numChildren?: string;
//   employmentStatus?: string;
//   travelHistory?: string;
//   holdValidPassports?: string;
//   previousRefusals?: string;

//   // Business specific
//   companyName?: string;
//   designation?: string;
//   businessEmail?: string;
//   invitationLetter?: string;
//   previousTravelHistory?: string;

//   // Student specific
//   visaSubtype?: string; // Student or Conference
//   intakeDate?: string;
//   admissionLetterAvailable?: string;
//   sponsorDetails?: string;
// }

// type Step = 1 | 2 | 3 | 4;

// // ─── Shared UI Components ────────────────────────────────────────────────────

// const InputField = ({
//   label,
//   placeholder,
//   type = 'text',
//   value,
//   onChange,
//   required,
// }: {
//   label: string;
//   placeholder: string;
//   type?: string;
//   value: string;
//   onChange: (v: string) => void;
//   required?: boolean;
// }) => (
//   <div>
//     <label className="block text-sm font-medium text-gray-700 mb-1.5">
//       {label} {required && <span className="text-red-500">*</span>}
//     </label>
//     <input
//       type={type}
//       value={value}
//       onChange={(e) => onChange(e.target.value)}
//       placeholder={placeholder}
//       className="w-full px-4 py-3 bg-[#F7F8FA] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] transition-all text-sm text-gray-800 placeholder:text-gray-400"
//     />
//   </div>
// );

// const RadioGroup = ({
//   label,
//   name,
//   options,
//   value,
//   onChange,
//   required,
// }: {
//   label: string;
//   name: string;
//   options: { value: string; label: string }[];
//   value: string;
//   onChange: (v: string) => void;
//   required?: boolean;
// }) => (
//   <div>
//     <label className="block text-sm font-medium text-gray-700 mb-3">
//       {label} {required && <span className="text-red-500">*</span>}
//     </label>
//     <div className="flex flex-col gap-2">
//       {options.map((opt) => (
//         <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer">
//           <input
//             type="radio"
//             name={name}
//             value={opt.value}
//             checked={value === opt.value}
//             onChange={() => onChange(opt.value)}
//             className="w-4 h-4 accent-[#1F2A6B]"
//           />
//           <span className="text-sm text-gray-700">{opt.label}</span>
//         </label>
//       ))}
//     </div>
//   </div>
// );

// const SelectField = ({
//   label,
//   value,
//   onChange,
//   options,
//   placeholder,
//   required,
// }: {
//   label: string;
//   value: string;
//   onChange: (v: string) => void;
//   options: string[];
//   placeholder?: string;
//   required?: boolean;
// }) => {
//   const [open, setOpen] = useState(false);
//   return (
//     <div className="relative">
//       <label className="block text-sm font-medium text-gray-700 mb-1.5">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>
//       <button
//         type="button"
//         onClick={() => setOpen((o) => !o)}
//         className="w-full px-4 py-3 bg-[#F7F8FA] border border-gray-200 rounded-lg text-left text-sm flex items-center justify-between transition-all focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
//       >
//         <span className={value ? 'text-gray-800' : 'text-gray-400'}>
//           {value || placeholder || 'Select…'}
//         </span>
//         <svg
//           className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
//           fill="none"
//           viewBox="0 0 24 24"
//           stroke="currentColor"
//         >
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//         </svg>
//       </button>
//       {open && (
//         <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden max-h-60 overflow-y-auto">
//           {options.map((opt) => (
//             <button
//               key={opt}
//               type="button"
//               onClick={() => {
//                 onChange(opt);
//                 setOpen(false);
//               }}
//               className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
//             >
//               {opt}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// const AssistanceCard = () => (
//   <div className="bg-[#1F2A6B] rounded-xl text-white p-5 flex flex-col gap-3 sticky top-8">
//     <div className="flex items-center gap-2.5">
//       <HelpCircle size={22} />
//       <h3 className="text-base font-bold">Need Assistance?</h3>
//     </div>
//     <p className="text-sm opacity-90 leading-relaxed">
//       Our visa experts are available 24/7 to guide you through the process.
//     </p>
//     <button className="w-full bg-white text-[#1F2A6B] rounded-lg font-bold text-sm py-2.5 hover:bg-gray-100 transition-colors">
//       Contact Support
//     </button>
//   </div>
// );

// // ─── Review Field ─────────────────────────────────────────────────────────────

// const ReviewField = ({ label, value }: { label: string; value: string }) => (
//   <div className="flex flex-col gap-0.5">
//     <span className="text-xs text-gray-500 font-medium">{label}</span>
//     <span className="text-sm text-gray-900 font-semibold">{value || 'Not provided'}</span>
//   </div>
// );

// // ─── Step Content ─────────────────────────────────────────────────────────────

// const Step1 = ({
//   data,
//   update,
//   visaType,
// }: {
//   data: FormData;
//   update: (field: keyof FormData, val: string) => void;
//   visaType: string;
// }) => {
//   const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
//   const isBusiness = visaType.toLowerCase().includes('business');
//   const isStudent = visaType.toLowerCase().includes('student');

//   if (isBusiness) {
//     return (
//       <div className="space-y-5">
//         <InputField
//           label="Applicant Name"
//           placeholder=""
//           value={data.fullName}
//           onChange={(v) => update('fullName', v)}
//           required
//         />
//         <InputField
//           label="Company Name"
//           placeholder=""
//           value={data.companyName || ''}
//           onChange={(v) => update('companyName', v)}
//           required
//         />
//         <InputField
//           label="Designation"
//           placeholder=""
//           value={data.designation || ''}
//           onChange={(v) => update('designation', v)}
//           required
//         />
//         <InputField
//           label="Business Email"
//           placeholder=""
//           type="email"
//           value={data.businessEmail || ''}
//           onChange={(v) => update('businessEmail', v)}
//           required
//         />
//         <InputField
//           label="Contact Number"
//           placeholder=""
//           type="tel"
//           value={data.mobileNumber}
//           onChange={(v) => update('mobileNumber', v)}
//           required
//         />
//       </div>
//     );
//   }

//   if (isStudent) {
//     return (
//       <div className="space-y-5">
//         <InputField
//           label="Full Name"
//           placeholder=""
//           value={data.fullName}
//           onChange={(v) => update('fullName', v)}
//           required
//         />
//         <InputField
//           label="Contact Number"
//           placeholder=""
//           type="tel"
//           value={data.mobileNumber}
//           onChange={(v) => update('mobileNumber', v)}
//           required
//         />
//         <InputField
//           label="Email"
//           placeholder=""
//           type="email"
//           value={data.email}
//           onChange={(v) => update('email', v)}
//           required
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-5">
//       <InputField
//         label={isFamily ? 'Primary Applicant Name *' : 'Full Name (as per passport) *'}
//         placeholder=""
//         value={data.fullName}
//         onChange={(v) => update('fullName', v)}
//       />
//       <InputField
//         label="Contact Number *"
//         placeholder=""
//         type="tel"
//         value={data.mobileNumber}
//         onChange={(v) => update('mobileNumber', v)}
//       />
//       <InputField
//         label="Email *"
//         placeholder=""
//         type="email"
//         value={data.email}
//         onChange={(v) => update('email', v)}
//       />
//       {!isFamily && (
//         <div className="grid grid-cols-2 gap-4">
//           <InputField
//             label="Current City"
//             placeholder=""
//             value={data.currentCity || ''}
//             onChange={(v) => update('currentCity', v)}
//             required
//           />
//           <InputField
//             label="Country"
//             placeholder=""
//             value={data.country || ''}
//             onChange={(v) => update('country', v)}
//             required
//           />
//         </div>
//       )}
//     </div>
//   );
// };

// const Step2 = ({
//   data,
//   update,
//   visaType,
// }: {
//   data: FormData;
//   update: (field: keyof FormData, val: string) => void;
//   visaType: string;
// }) => {
//   const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
//   const isBusiness = visaType.toLowerCase().includes('business');
//   const isStudent = visaType.toLowerCase().includes('student');

//   if (isBusiness) {
//     return (
//       <div className="space-y-5">
//         <InputField
//           label="Destination Country"
//           placeholder=""
//           value={data.destinationCountry}
//           onChange={(v) => update('destinationCountry', v)}
//           required
//         />
//         <SelectField
//           label="Purpose"
//           value={data.purpose}
//           onChange={(v) => update('purpose', v)}
//           options={['Business', 'Meeting', 'Conference', 'Other']}
//           placeholder="Select purpose"
//           required
//         />
//         <InputField
//           label="Travel Date"
//           placeholder="DD/MM/YYYY"
//           type="date"
//           value={data.travelDate}
//           onChange={(v) => update('travelDate', v)}
//           required
//         />
//       </div>
//     );
//   }

//   if (isStudent) {
//     return (
//       <div className="space-y-5">
//         <InputField
//           label="Destination Country"
//           placeholder=""
//           value={data.destinationCountry}
//           onChange={(v) => update('destinationCountry', v)}
//           required
//         />
//         <SelectField
//           label="Visa Type"
//           value={data.visaSubtype || ''}
//           onChange={(v) => update('visaSubtype', v)}
//           options={['Student Visa', 'Conference Visa', 'Short-term Study']}
//           placeholder="Select visa type"
//           required
//         />
//         <InputField
//           label="Intake / Event Date"
//           placeholder="DD/MM/YYYY"
//           type="date"
//           value={data.intakeDate || ''}
//           onChange={(v) => update('intakeDate', v)}
//           required
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-5">
//       <InputField
//         label="Destination Country *"
//         placeholder=""
//         value={data.destinationCountry}
//         onChange={(v) => update('destinationCountry', v)}
//       />
//       <InputField
//         label="Tentative Travel Date *"
//         placeholder=""
//         type="date"
//         value={data.travelDate}
//         onChange={(v) => update('travelDate', v)}
//       />
//       {isFamily ? (
//         <div className="grid grid-cols-2 gap-4">
//           <InputField
//             label="Number of Adults *"
//             placeholder=""
//             value={data.numAdults || ''}
//             onChange={(v) => update('numAdults', v)}
//           />
//           <InputField
//             label="Number of Children *"
//             placeholder=""
//             value={data.numChildren || ''}
//             onChange={(v) => update('numChildren', v)}
//           />
//         </div>
//       ) : (
//         <SelectField
//           label="Purpose"
//           value={data.purpose}
//           onChange={(v) => update('purpose', v)}
//           options={['Tourism', 'Business', 'Visit', 'Other']}
//           placeholder="Select purpose"
//           required
//         />
//       )}
//     </div>
//   );
// };

// const Step3 = ({
//   data,
//   update,
//   visaType,
// }: {
//   data: FormData;
//   update: (field: keyof FormData, val: string) => void;
//   visaType: string;
// }) => {
//   const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
//   const isBusiness = visaType.toLowerCase().includes('business');
//   const isStudent = visaType.toLowerCase().includes('student');

//   if (isBusiness) {
//     return (
//       <div className="space-y-8">
//         <RadioGroup
//           label="Invitation Letter Available? *"
//           name="invitationLetter"
//           options={[
//             { value: 'Yes', label: 'Yes' },
//             { value: 'No', label: 'No' },
//           ]}
//           value={data.invitationLetter || ''}
//           onChange={(v) => update('invitationLetter', v)}
//         />
//         <RadioGroup
//           label="Previous Travel History? *"
//           name="previousTravelHistory"
//           options={[
//             { value: 'Yes', label: 'Yes' },
//             { value: 'No', label: 'No' },
//           ]}
//           value={data.previousTravelHistory || ''}
//           onChange={(v) => update('previousTravelHistory', v)}
//         />
//       </div>
//     );
//   }

//   if (isStudent) {
//     return (
//       <div className="space-y-8">
//         <RadioGroup
//           label="Admission Letter / Invitation Available? *"
//           name="admissionLetterAvailable"
//           options={[
//             { value: 'Yes', label: 'Yes' },
//             { value: 'No', label: 'No' },
//           ]}
//           value={data.admissionLetterAvailable || ''}
//           onChange={(v) => update('admissionLetterAvailable', v)}
//         />
//         <RadioGroup
//           label="Sponsor Details *"
//           name="sponsorDetails"
//           options={[
//             { value: 'Self', label: 'Self' },
//             { value: 'Parents', label: 'Parents' },
//             { value: 'Company', label: 'Company' },
//           ]}
//           value={data.sponsorDetails || ''}
//           onChange={(v) => update('sponsorDetails', v)}
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-8">
//       {isFamily ? (
//         <>
//           <RadioGroup
//             label="Is everyone holding valid passports? *"
//             name="holdValidPassports"
//             options={[
//               { value: 'Yes', label: 'Yes' },
//               { value: 'No', label: 'No' },
//             ]}
//             value={data.holdValidPassports || ''}
//             onChange={(v) => update('holdValidPassports', v)}
//           />
//           <RadioGroup
//             label="Any previous visa refusals? *"
//             name="previousRefusals"
//             options={[
//               { value: 'Yes', label: 'Yes' },
//               { value: 'No', label: 'No' },
//             ]}
//             value={data.previousRefusals || ''}
//             onChange={(v) => update('previousRefusals', v)}
//           />
//         </>
//       ) : (
//         <>
//           <RadioGroup
//             label="Employment Status"
//             name="employmentStatus"
//             options={[
//               { value: 'Employed', label: 'Employed' },
//               { value: 'Self-employed', label: 'Self-employed' },
//             ]}
//             value={data.employmentStatus || ''}
//             onChange={(v) => update('employmentStatus', v)}
//             required
//           />
//           <RadioGroup
//             label="Travel History"
//             name="travelHistory"
//             options={[
//               { value: 'Yes', label: 'Yes' },
//               { value: 'No', label: 'No' },
//             ]}
//             value={data.travelHistory || ''}
//             onChange={(v) => update('travelHistory', v)}
//             required
//           />
//         </>
//       )}
//     </div>
//   );
// };

// const Step4 = ({
//   data,
//   visaType,
// }: {
//   data: FormData;
//   visaType: string;
// }) => {
//   const isBusiness = visaType.toLowerCase().includes('business');
//   const isStudent = visaType.toLowerCase().includes('student');

//   return (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-xl font-bold text-gray-900 mb-1">Review Your Information</h2>
//         <p className="text-sm text-gray-500">
//           Please verify all details are correct before submitting. You can go back to edit any
//           information if needed.
//         </p>
//       </div>

//       {/* Review Grid */}
//       <div className="grid grid-cols-2 gap-x-4 gap-y-3">
//         {isBusiness ? (
//           <>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Applicant Name" value={data.fullName} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Company" value={data.companyName || ''} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Designation" value={data.designation || ''} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Contact" value={data.mobileNumber} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Business Email" value={data.businessEmail || ''} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Destination" value={data.destinationCountry} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Purpose" value={data.purpose} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Travel Date" value={data.travelDate} />
//             </div>
//           </>
//         ) : isStudent ? (
//           <>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Full Name" value={data.fullName} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Contact" value={data.mobileNumber} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Email" value={data.email} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Destination" value={data.destinationCountry} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Visa Type" value={data.visaSubtype || ''} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg">
//               <ReviewField label="Event Date" value={data.intakeDate || ''} />
//             </div>
//             <div className="bg-gray-50 p-3 rounded-lg w-full col-span-2">
//               <ReviewField label="Sponsor" value={data.sponsorDetails || ''} />
//             </div>
//           </>
//         ) : (
//           <>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Primary Applicant" value={data.fullName} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Contact" value={data.mobileNumber} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Email" value={data.email} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Destination" value={data.destinationCountry} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Travel Date" value={data.travelDate} />
//             </div>
//             <div className="bg-gray-50 p-4 rounded-lg">
//               <ReviewField label="Purpose" value={data.purpose} />
//             </div>
//           </>
//         )}
//       </div>

//       {isBusiness && (
//         <>
//           <div className="bg-[#4338CA] rounded-2xl p-6 text-white overflow-hidden relative">
//             <div className="relative z-10">
//               <div className="flex items-center gap-2 mb-4">
//                 <span className="text-xl">🚀</span>
//                 <h3 className="text-lg font-bold">Corporate Visa Advantages</h3>
//               </div>
//               <div className="grid grid-cols-2 gap-x-6 gap-y-3">
//                 {[
//                   'Dedicated Account Manager',
//                   'Multi-Entry Visa Support',
//                   'Corporate Bulk Processing',
//                   'Express Documentation',
//                 ].map((text, idx) => (
//                   <div key={idx} className="flex items-center gap-2 text-xs opacity-90">
//                     <Check size={14} className="text-green-400" />
//                     {text}
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
//           </div>

//           <div className="grid grid-cols-3 gap-3">
//             {[
//               { label: '24-48 Hour', sub: 'Initial Review', color: 'bg-green-50 text-green-700', icon: '⚡' },
//               { label: '98% Success', sub: 'Approval Rate', color: 'bg-purple-50 text-purple-700', icon: '📋' },
//               { label: '150+ Countries', sub: 'We Process', color: 'bg-orange-50 text-orange-700', icon: '🌍' },
//             ].map((stat, idx) => (
//               <div key={idx} className={`${stat.color} rounded-xl p-3 text-center border border-current/10`}>
//                 <div className="text-xs mb-1">{stat.icon}</div>
//                 <div className="text-sm font-bold leading-tight">{stat.label}</div>
//                 <div className="text-[10px] opacity-80">{stat.sub}</div>
//               </div>
//             ))}
//           </div>

//           <div className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] p-4 rounded-r-lg">
//             <p className="text-xs text-[#92400E] leading-relaxed">
//               💡 <strong>Pro Tip:</strong> Business visas often require invitation letters from the host company. Our team will help you prepare all necessary documentation including company registration certificates, tax documents, and invitation letters to maximize approval chances.
//             </p>
//           </div>
//         </>
//       )}

//       {isStudent && (
//         <>
//           <div className="bg-[#1F2A6B] rounded-2xl p-6 text-white overflow-hidden relative">
//             <div className="relative z-10">
//               <div className="flex items-center gap-2 mb-4">
//                 <span className="text-xl">🎯</span>
//                 <h3 className="text-lg font-bold">Student & Conference Visa Benefits</h3>
//               </div>
//               <div className="grid grid-cols-2 gap-x-6 gap-y-6">
//                 <div>
//                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
//                      <Check size={14} className="text-green-400" /> Specialized Documentation
//                    </div>
//                    <p className="text-[10px] opacity-70 ml-5">Expert help with admission letters & invitations</p>
//                 </div>
//                 <div>
//                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
//                      <Check size={14} className="text-green-400" /> Financial Proof Guidance
//                    </div>
//                    <p className="text-[10px] opacity-70 ml-5">Support with bank statements & sponsorship letters</p>
//                 </div>
//                 <div>
//                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
//                      <Check size={14} className="text-green-400" /> Interview Preparation
//                    </div>
//                    <p className="text-[10px] opacity-70 ml-5">Mock sessions for visa interview success</p>
//                 </div>
//                 <div>
//                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
//                      <Check size={14} className="text-green-400" /> Academic Verification
//                    </div>
//                    <p className="text-[10px] opacity-70 ml-5">Assistance with transcripts & certificates</p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="grid grid-cols-3 gap-3">
//              {[
//                { label: '96% Success', sub: 'For Students', color: 'bg-green-50 text-green-700', icon: '✅' },
//                { label: '15,000+', sub: 'Students Helped', color: 'bg-blue-50 text-blue-700', icon: '🎓' },
//                { label: '7-10 Days', sub: 'Avg. Processing', color: 'bg-pink-50 text-pink-700', icon: '⚡' },
//              ].map((stat, idx) => (
//                <div key={idx} className={`${stat.color} rounded-xl p-3 text-center border border-current/10`}>
//                  <div className="text-xs mb-1">{stat.icon}</div>
//                  <div className="text-sm font-bold leading-tight">{stat.label}</div>
//                  <div className="text-[10px] opacity-80">{stat.sub}</div>
//                </div>
//              ))}
//           </div>

//           <div className="bg-[#F0F7FF] border border-[#BFDBFE] rounded-xl p-5">
//              <div className="flex items-center gap-2 mb-3">
//                <span className="text-sm font-bold text-[#1E40AF]">🗂️ Required Documents Checklist:</span>
//              </div>
//              <ul className="grid grid-cols-1 gap-1 text-[11px] text-[#1E40AF]">
//                {[
//                  'Valid passport (minimum 6 months validity)',
//                  'University acceptance/admission letter',
//                  'Conference invitation letter (for attendees)',
//                  'Proof of financial support or sponsorship',
//                  'Academic transcripts & certificates',
//                  'Travel insurance coverage',
//                  'Accommodation confirmation',
//                ].map((item, idx) => (
//                  <li key={idx} className="flex items-start gap-2">
//                    <span className="text-blue-300">•</span> {item}
//                  </li>
//                ))}
//              </ul>
//           </div>

//           <div className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] p-4 rounded-r-lg">
//             <p className="text-xs text-[#92400E] leading-relaxed">
//               💡 <strong>Expert Tips for Higher Approval:</strong> Apply 8-12 weeks before your course/event starts. Ensure your financial documents show sufficient funds for tuition and living expenses. Prepare a compelling Statement of Purpose explaining your academic goals and intent to return home.
//             </p>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// // ─── Main Component ──────────────────────────────────────────────────────────

// const VisaApplicationForm = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const visaType: string = (location.state as { visaType?: string })?.visaType ?? 'Individual';
//   const isBusiness = visaType.toLowerCase().includes('business');
//   const isStudent = visaType.toLowerCase().includes('student');
//   const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');

//   const [currentStep, setCurrentStep] = useState<Step>(1);
//   const [submitted, setSubmitted] = useState(false);

//   const [formData, setFormData] = useState<FormData>({
//     fullName: '',
//     mobileNumber: '',
//     email: '',
//     destinationCountry: '',
//     travelDate: '',
//     purpose: '',
//   });

//   const update = (field: keyof FormData, value: string) =>
//     setFormData((prev) => ({ ...prev, [field]: value }));

//   const canContinueStep1 =
//     isBusiness ? (formData.fullName && formData.companyName && formData.designation && formData.businessEmail && formData.mobileNumber) :
//     isStudent ? (formData.fullName && formData.mobileNumber && formData.email) :
//     isFamily ? (formData.fullName && formData.mobileNumber && formData.email) :
//     (formData.fullName && formData.mobileNumber && formData.email && formData.currentCity && formData.country);
  
//   const canContinueStep2 =
//     isBusiness ? (formData.destinationCountry && formData.purpose && formData.travelDate) :
//     isStudent ? (formData.destinationCountry && formData.visaSubtype && formData.intakeDate) :
//     isFamily ? (formData.destinationCountry && formData.travelDate && formData.numAdults && formData.numChildren) :
//     (formData.destinationCountry && formData.travelDate && formData.purpose);
  
//   const canContinueStep3 = 
//     isBusiness ? (formData.invitationLetter && formData.previousTravelHistory) :
//     isStudent ? (formData.admissionLetterAvailable && formData.sponsorDetails) :
//     isFamily ? (formData.holdValidPassports && formData.previousRefusals) :
//     (formData.employmentStatus && formData.travelHistory);

//   const canContinue =
//     currentStep === 1 ? canContinueStep1 :
//     currentStep === 2 ? canContinueStep2 :
//     currentStep === 3 ? canContinueStep3 : true;

//   const handleContinue = () => {
//     if (currentStep < 4) setCurrentStep((s) => (s + 1) as Step);
//   };
//   const handleBack = () => {
//     if (currentStep > 1) setCurrentStep((s) => (s - 1) as Step);
//     else navigate('/visa');
//   };
//   const handleSubmit = () => {
//     setSubmitted(true);
//   };

//   if (submitted) {
//     return (
//       <div className="min-h-screen bg-[#F7F8FA] py-16 px-4">
//         <div className="max-w-[1000px] mx-auto">
//           {/* Stepper (all completed) */}
//           <div className="max-w-[800px] mx-auto mb-16">
//              <VisaProcessStepper currentStep={4} visaType={visaType} />
//           </div>

//           <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-8 md:p-16 text-center">
//             <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
//               <Check size={40} className="text-green-500" />
//             </div>
//             <h2 className="text-4xl font-bold text-gray-900 mb-4">Application Submitted Successfully!</h2>
//             <p className="text-gray-500 text-lg mb-12">
//               Thank you for choosing us. Our visa experts will review your application shortly.
//             </p>

//             {/* Feature Grid */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
//                {[
//                  { title: 'Free Eligibility Check', desc: 'Get your visa eligibility assessed at no cost', icon: '✅' },
//                  { title: 'Document Checklist in 24 Hours', desc: 'Receive a personalized document checklist within a day', icon: '📄' },
//                  { title: 'End-to-End Visa Support', desc: 'Complete assistance throughout the visa process', icon: '🛡️' },
//                  { title: 'Dedicated Case Manager', desc: 'Your personal expert to guide you every step', icon: '👥' },
//                ].map((item, idx) => (
//                  <div key={idx} className="bg-[#F8FAFF] rounded-2xl p-6 flex items-start gap-4 text-left border border-blue-50">
//                     <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
//                       <span className="text-xl">{item.icon}</span>
//                     </div>
//                     <div>
//                       <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
//                       <p className="text-sm text-gray-500">{item.desc}</p>
//                     </div>
//                  </div>
//                ))}
//             </div>

//             {/* Next Steps */}
//             <div className="bg-[#EBFFF4] rounded-2xl p-8 mb-8 text-left border border-green-100">
//                <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">What happens next?</h3>
//                <div className="space-y-4 max-w-xl mx-auto">
//                   <div className="flex items-center gap-3">
//                     <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
//                       <Check size={12} />
//                     </div>
//                     <span className="text-gray-700 font-medium">Our visa expert will contact you within 24 hours</span>
//                   </div>
//                   <div className="flex items-center gap-3">
//                     <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
//                       <Check size={12} />
//                     </div>
//                     <span className="text-gray-700 font-medium">You'll receive a detailed document checklist</span>
//                   </div>
//                   <div className="flex items-center gap-3">
//                     <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
//                       <Check size={12} />
//                     </div>
//                     <span className="text-gray-700 font-medium">We'll guide you through every step of the application</span>
//                   </div>
//                </div>
               
//                <div className="mt-8 flex justify-center">
//                   <button className="bg-[#25D366] text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#1ebd5e] transition-all shadow-lg">
//                      <span className="text-xl">💬</span> Talk to Visa Expert on WhatsApp
//                   </button>
//                </div>
//             </div>

//             <button
//               onClick={() => navigate('/visa')}
//               className="text-[#1F2A6B] font-bold py-2 px-4 hover:underline"
//             >
//               Submit Another Application
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20">
//       {/* Header */}
//       <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
//         <div className="w-full max-w-[1400px] mx-auto px-10">
//           <h1 className="text-white text-[19px] font-bold tracking-wide">
//             Complete Visa Process Guide
//           </h1>
//         </div>
//       </div>

//       {/* Breadcrumb */}
//       <div className="max-w-[1400px] mx-auto px-10 pt-5 pb-1">
//         <div className="flex items-center gap-2 text-sm">
//           <ChevronLeft size={16} className="text-gray-400 cursor-pointer" onClick={() => navigate(-1)} />
//           <span
//             className="text-[#4F8AFF] font-medium cursor-pointer hover:underline"
//             onClick={() => navigate('/')}
//           >
//             Home
//           </span>
//           <span className="text-gray-400">›</span>
//           <span
//             className="text-[#4F8AFF] font-medium cursor-pointer hover:underline"
//             onClick={() => navigate('/visa')}
//           >
//             Visa
//           </span>
//           <span className="text-gray-400">›</span>
//           <span className="text-gray-600 font-medium">
//             {currentStep === 1 ? (isBusiness ? 'Business information' : isStudent ? 'Personal details' : 'Personal information') : 
//              currentStep === 2 ? (isBusiness ? 'Travel Details' : isStudent ? 'Visa Details' : 'Travel Details') :
//              currentStep === 3 ? 'Additional Information' : 'Review Your Information'}
//           </span>
//         </div>
//       </div>

//       {/* Stepper */}
//       <div className="max-w-[800px] mx-auto px-6">
//         <VisaProcessStepper currentStep={currentStep} visaType={visaType} />
//       </div>

//       {/* Content */}
//       <main className="max-w-[1400px] mx-auto px-10">
//         <div
//           className={`grid gap-8 ${currentStep === 4 ? 'grid-cols-1 max-w-[720px] mx-auto' : 'grid-cols-1 lg:grid-cols-[1fr_320px]'}`}
//         >
//           {/* Form card */}
//           <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
//             {currentStep === 1 && <Step1 data={formData} update={update} visaType={visaType} />}
//             {currentStep === 2 && <Step2 data={formData} update={update} visaType={visaType} />}
//             {currentStep === 3 && <Step3 data={formData} update={update} visaType={visaType} />}
//             {currentStep === 4 && <Step4 data={formData} visaType={visaType} />}
//           </div>

//           {/* Assistance card — only on steps 1–3 */}
//           {currentStep !== 4 && (
//             <div>
//               <AssistanceCard />
//             </div>
//           )}
//         </div>

//         {/* Navigation */}
//         <div
//           className={`flex justify-between mt-8 ${currentStep === 4 ? 'max-w-[720px] mx-auto' : ''}`}
//         >
//           <button
//             onClick={handleBack}
//             className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
//           >
//             Back
//           </button>

//           {currentStep < 4 ? (
//             <button
//               onClick={handleContinue}
//               disabled={!canContinue}
//               className={`px-8 py-2.5 rounded-lg text-sm font-bold text-white transition-all ${
//                 canContinue
//                   ? 'bg-[#1F2A6B] hover:bg-[#162055] shadow hover:-translate-y-0.5'
//                   : 'bg-gray-300 cursor-not-allowed'
//               }`}
//             >
//               Continue
//             </button>
//           ) : (
//             <button
//               onClick={handleSubmit}
//               className="px-8 py-2.5 rounded-lg text-sm font-bold text-white bg-[#1F2A6B] hover:bg-[#162055] shadow hover:-translate-y-0.5 transition-all"
//             >
//               Submit your Application
//             </button>
//           )}
//         </div>
//       </main>

//       <div className="mt-20">
//         <Footer />
//       </div>
//     </div>
//   );
// };

// export default VisaApplicationForm;


import { useState } from 'react';
import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import Footer from '@/components/layout/Footer';
import { ChevronLeft, HelpCircle, Check } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

// ─── Types ───────────────────────────────────────────────────────────────────

interface FormData {
  // Common
  fullName: string;
  mobileNumber: string;
  email: string;
  destinationCountry: string;
  travelDate: string;
  purpose: string;

  // Individual/Family specific
  currentCity?: string;
  country?: string;
  numAdults?: string;
  numChildren?: string;
  employmentStatus?: string;
  travelHistory?: string;
  holdValidPassports?: string;
  previousRefusals?: string;

  // Business specific
  companyName?: string;
  designation?: string;
  businessEmail?: string;
  invitationLetter?: string;
  previousTravelHistory?: string;

  // Student specific
  visaSubtype?: string; // Student or Conference
  intakeDate?: string;
  admissionLetterAvailable?: string;
  sponsorDetails?: string;
}

type Step = 1 | 2 | 3 | 4;

// ─── Shared UI Components ────────────────────────────────────────────────────

const InputField = ({
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  required,
}: {
  label: string;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-4 py-3 bg-[#F7F8FA] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] transition-all text-sm text-gray-800 placeholder:text-gray-400"
    />
  </div>
);

const RadioGroup = ({
  label,
  name,
  options,
  value,
  onChange,
  required,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-3">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="flex flex-col gap-2">
      {options.map((opt) => (
        <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className="w-4 h-4 accent-[#1F2A6B]"
          />
          <span className="text-sm text-gray-700">{opt.label}</span>
        </label>
      ))}
    </div>
  </div>
);

const SelectField = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-4 py-3 bg-[#F7F8FA] border border-gray-200 rounded-lg text-left text-sm flex items-center justify-between transition-all focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
      >
        <span className={value ? 'text-gray-800' : 'text-gray-400'}>
          {value || placeholder || 'Select…'}
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AssistanceCard = () => (
  <div className="bg-[#1F2A6B] rounded-xl text-white p-5 flex flex-col gap-3 sticky top-8">
    <div className="flex items-center gap-2.5">
      <HelpCircle size={22} />
      <h3 className="text-base font-bold">Need Assistance?</h3>
    </div>
    <p className="text-sm opacity-90 leading-relaxed">
      Our visa experts are available 24/7 to guide you through the process.
    </p>
    <button className="w-full bg-white text-[#1F2A6B] rounded-lg font-bold text-sm py-2.5 hover:bg-gray-100 transition-colors">
      Contact Support
    </button>
  </div>
);

// ─── Review Field ─────────────────────────────────────────────────────────────

const ReviewField = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs text-gray-500 font-medium">{label}</span>
    <span className="text-sm text-gray-900 font-semibold">{value || 'Not provided'}</span>
  </div>
);

// ─── Step Content ─────────────────────────────────────────────────────────────

const Step1 = ({
  data,
  update,
  visaType,
}: {
  data: FormData;
  update: (field: keyof FormData, val: string) => void;
  visaType: string;
}) => {
  const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
  const isBusiness = visaType.toLowerCase().includes('business');
  const isStudent = visaType.toLowerCase().includes('student');

  if (isBusiness) {
    return (
      <div className="space-y-5">
        <InputField
          label="Applicant Name"
          placeholder=""
          value={data.fullName}
          onChange={(v) => update('fullName', v)}
          required
        />
        <InputField
          label="Company Name"
          placeholder=""
          value={data.companyName || ''}
          onChange={(v) => update('companyName', v)}
          required
        />
        <InputField
          label="Designation"
          placeholder=""
          value={data.designation || ''}
          onChange={(v) => update('designation', v)}
          required
        />
        <InputField
          label="Business Email"
          placeholder=""
          type="email"
          value={data.businessEmail || ''}
          onChange={(v) => update('businessEmail', v)}
          required
        />
        <InputField
          label="Contact Number"
          placeholder=""
          type="tel"
          value={data.mobileNumber}
          onChange={(v) => update('mobileNumber', v)}
          required
        />
      </div>
    );
  }

  if (isStudent) {
    return (
      <div className="space-y-5">
        <InputField
          label="Full Name"
          placeholder=""
          value={data.fullName}
          onChange={(v) => update('fullName', v)}
          required
        />
        <InputField
          label="Contact Number"
          placeholder=""
          type="tel"
          value={data.mobileNumber}
          onChange={(v) => update('mobileNumber', v)}
          required
        />
        <InputField
          label="Email"
          placeholder=""
          type="email"
          value={data.email}
          onChange={(v) => update('email', v)}
          required
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <InputField
        label={isFamily ? 'Primary Applicant Name *' : 'Full Name (as per passport) *'}
        placeholder=""
        value={data.fullName}
        onChange={(v) => update('fullName', v)}
      />
      <InputField
        label="Contact Number *"
        placeholder=""
        type="tel"
        value={data.mobileNumber}
        onChange={(v) => update('mobileNumber', v)}
      />
      <InputField
        label="Email *"
        placeholder=""
        type="email"
        value={data.email}
        onChange={(v) => update('email', v)}
      />
      {!isFamily && (
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Current City"
            placeholder=""
            value={data.currentCity || ''}
            onChange={(v) => update('currentCity', v)}
            required
          />
          <InputField
            label="Country"
            placeholder=""
            value={data.country || ''}
            onChange={(v) => update('country', v)}
            required
          />
        </div>
      )}
    </div>
  );
};

const Step2 = ({
  data,
  update,
  visaType,
}: {
  data: FormData;
  update: (field: keyof FormData, val: string) => void;
  visaType: string;
}) => {
  const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
  const isBusiness = visaType.toLowerCase().includes('business');
  const isStudent = visaType.toLowerCase().includes('student');

  if (isBusiness) {
    return (
      <div className="space-y-5">
        <InputField
          label="Destination Country"
          placeholder=""
          value={data.destinationCountry}
          onChange={(v) => update('destinationCountry', v)}
          required
        />
        <SelectField
          label="Purpose"
          value={data.purpose}
          onChange={(v) => update('purpose', v)}
          options={['Business', 'Meeting', 'Conference', 'Other']}
          placeholder="Select purpose"
          required
        />
        <InputField
          label="Travel Date"
          placeholder="DD/MM/YYYY"
          type="date"
          value={data.travelDate}
          onChange={(v) => update('travelDate', v)}
          required
        />
      </div>
    );
  }

  if (isStudent) {
    return (
      <div className="space-y-5">
        <InputField
          label="Destination Country"
          placeholder=""
          value={data.destinationCountry}
          onChange={(v) => update('destinationCountry', v)}
          required
        />
        <SelectField
          label="Visa Type"
          value={data.visaSubtype || ''}
          onChange={(v) => update('visaSubtype', v)}
          options={['Student Visa', 'Conference Visa', 'Short-term Study']}
          placeholder="Select visa type"
          required
        />
        <InputField
          label="Intake / Event Date"
          placeholder="DD/MM/YYYY"
          type="date"
          value={data.intakeDate || ''}
          onChange={(v) => update('intakeDate', v)}
          required
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <InputField
        label="Destination Country *"
        placeholder=""
        value={data.destinationCountry}
        onChange={(v) => update('destinationCountry', v)}
      />
      <InputField
        label="Tentative Travel Date *"
        placeholder=""
        type="date"
        value={data.travelDate}
        onChange={(v) => update('travelDate', v)}
      />
      {isFamily ? (
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Number of Adults *"
            placeholder=""
            value={data.numAdults || ''}
            onChange={(v) => update('numAdults', v)}
          />
          <InputField
            label="Number of Children *"
            placeholder=""
            value={data.numChildren || ''}
            onChange={(v) => update('numChildren', v)}
          />
        </div>
      ) : (
        <SelectField
          label="Purpose"
          value={data.purpose}
          onChange={(v) => update('purpose', v)}
          options={['Tourism', 'Business', 'Visit', 'Other']}
          placeholder="Select purpose"
          required
        />
      )}
    </div>
  );
};

const Step3 = ({
  data,
  update,
  visaType,
}: {
  data: FormData;
  update: (field: keyof FormData, val: string) => void;
  visaType: string;
}) => {
  const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');
  const isBusiness = visaType.toLowerCase().includes('business');
  const isStudent = visaType.toLowerCase().includes('student');

  if (isBusiness) {
    return (
      <div className="space-y-8">
        <RadioGroup
          label="Invitation Letter Available? *"
          name="invitationLetter"
          options={[
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
          value={data.invitationLetter || ''}
          onChange={(v) => update('invitationLetter', v)}
        />
        <RadioGroup
          label="Previous Travel History? *"
          name="previousTravelHistory"
          options={[
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
          value={data.previousTravelHistory || ''}
          onChange={(v) => update('previousTravelHistory', v)}
        />
      </div>
    );
  }

  if (isStudent) {
    return (
      <div className="space-y-8">
        <RadioGroup
          label="Admission Letter / Invitation Available? *"
          name="admissionLetterAvailable"
          options={[
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
          value={data.admissionLetterAvailable || ''}
          onChange={(v) => update('admissionLetterAvailable', v)}
        />
        <RadioGroup
          label="Sponsor Details *"
          name="sponsorDetails"
          options={[
            { value: 'Self', label: 'Self' },
            { value: 'Parents', label: 'Parents' },
            { value: 'Company', label: 'Company' },
          ]}
          value={data.sponsorDetails || ''}
          onChange={(v) => update('sponsorDetails', v)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {isFamily ? (
        <>
          <RadioGroup
            label="Is everyone holding valid passports? *"
            name="holdValidPassports"
            options={[
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ]}
            value={data.holdValidPassports || ''}
            onChange={(v) => update('holdValidPassports', v)}
          />
          <RadioGroup
            label="Any previous visa refusals? *"
            name="previousRefusals"
            options={[
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ]}
            value={data.previousRefusals || ''}
            onChange={(v) => update('previousRefusals', v)}
          />
        </>
      ) : (
        <>
          <RadioGroup
            label="Employment Status"
            name="employmentStatus"
            options={[
              { value: 'Employed', label: 'Employed' },
              { value: 'Self-employed', label: 'Self-employed' },
            ]}
            value={data.employmentStatus || ''}
            onChange={(v) => update('employmentStatus', v)}
            required
          />
          <RadioGroup
            label="Travel History"
            name="travelHistory"
            options={[
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ]}
            value={data.travelHistory || ''}
            onChange={(v) => update('travelHistory', v)}
            required
          />
        </>
      )}
    </div>
  );
};

const Step4 = ({
  data,
  visaType,
}: {
  data: FormData;
  visaType: string;
}) => {
  const isBusiness = visaType.toLowerCase().includes('business');
  const isStudent = visaType.toLowerCase().includes('student');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Review Your Information</h2>
        <p className="text-sm text-gray-500">
          Please verify all details are correct before submitting. You can go back to edit any
          information if needed.
        </p>
      </div>

      {/* Review Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        {isBusiness ? (
          <>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Applicant Name" value={data.fullName} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Company" value={data.companyName || ''} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Designation" value={data.designation || ''} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Contact" value={data.mobileNumber} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Business Email" value={data.businessEmail || ''} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Destination" value={data.destinationCountry} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Purpose" value={data.purpose} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Travel Date" value={data.travelDate} />
            </div>
          </>
        ) : isStudent ? (
          <>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Full Name" value={data.fullName} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Contact" value={data.mobileNumber} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Email" value={data.email} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Destination" value={data.destinationCountry} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Visa Type" value={data.visaSubtype || ''} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <ReviewField label="Event Date" value={data.intakeDate || ''} />
            </div>
            <div className="bg-gray-50 p-3 rounded-lg w-full col-span-2">
              <ReviewField label="Sponsor" value={data.sponsorDetails || ''} />
            </div>
          </>
        ) : (
          <>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Primary Applicant" value={data.fullName} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Contact" value={data.mobileNumber} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Email" value={data.email} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Destination" value={data.destinationCountry} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Travel Date" value={data.travelDate} />
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <ReviewField label="Purpose" value={data.purpose} />
            </div>
          </>
        )}
      </div>

      {isBusiness && (
        <>
          <div className="bg-[#4338CA] rounded-2xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🚀</span>
                <h3 className="text-lg font-bold">Corporate Visa Advantages</h3>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {[
                  'Dedicated Account Manager',
                  'Multi-Entry Visa Support',
                  'Corporate Bulk Processing',
                  'Express Documentation',
                ].map((text, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs opacity-90">
                    <Check size={14} className="text-green-400" />
                    {text}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '24-48 Hour', sub: 'Initial Review', color: 'bg-green-50 text-green-700', icon: '⚡' },
              { label: '98% Success', sub: 'Approval Rate', color: 'bg-purple-50 text-purple-700', icon: '📋' },
              { label: '150+ Countries', sub: 'We Process', color: 'bg-orange-50 text-orange-700', icon: '🌍' },
            ].map((stat, idx) => (
              <div key={idx} className={`${stat.color} rounded-xl p-3 text-center border border-current/10`}>
                <div className="text-xs mb-1">{stat.icon}</div>
                <div className="text-sm font-bold leading-tight">{stat.label}</div>
                <div className="text-[10px] opacity-80">{stat.sub}</div>
              </div>
            ))}
          </div>

          <div className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] p-4 rounded-r-lg">
            <p className="text-xs text-[#92400E] leading-relaxed">
              💡 <strong>Pro Tip:</strong> Business visas often require invitation letters from the host company. Our team will help you prepare all necessary documentation including company registration certificates, tax documents, and invitation letters to maximize approval chances.
            </p>
          </div>
        </>
      )}

      {isStudent && (
        <>
          <div className="bg-[#1F2A6B] rounded-2xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🎯</span>
                <h3 className="text-lg font-bold">Student & Conference Visa Benefits</h3>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold mb-1">
                    <Check size={14} className="text-green-400" /> Specialized Documentation
                  </div>
                  <p className="text-[10px] opacity-70 ml-5">Expert help with admission letters & invitations</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold mb-1">
                    <Check size={14} className="text-green-400" /> Financial Proof Guidance
                  </div>
                  <p className="text-[10px] opacity-70 ml-5">Support with bank statements & sponsorship letters</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold mb-1">
                    <Check size={14} className="text-green-400" /> Interview Preparation
                  </div>
                  <p className="text-[10px] opacity-70 ml-5">Mock sessions for visa interview success</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold mb-1">
                    <Check size={14} className="text-green-400" /> Academic Verification
                  </div>
                  <p className="text-[10px] opacity-70 ml-5">Assistance with transcripts & certificates</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '96% Success', sub: 'For Students', color: 'bg-green-50 text-green-700', icon: '✅' },
              { label: '15,000+', sub: 'Students Helped', color: 'bg-blue-50 text-blue-700', icon: '🎓' },
              { label: '7-10 Days', sub: 'Avg. Processing', color: 'bg-pink-50 text-pink-700', icon: '⚡' },
            ].map((stat, idx) => (
              <div key={idx} className={`${stat.color} rounded-xl p-3 text-center border border-current/10`}>
                <div className="text-xs mb-1">{stat.icon}</div>
                <div className="text-sm font-bold leading-tight">{stat.label}</div>
                <div className="text-[10px] opacity-80">{stat.sub}</div>
              </div>
            ))}
          </div>

          <div className="bg-[#F0F7FF] border border-[#BFDBFE] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-bold text-[#1E40AF]">🗂️ Required Documents Checklist:</span>
            </div>
            <ul className="grid grid-cols-1 gap-1 text-[11px] text-[#1E40AF]">
              {[
                'Valid passport (minimum 6 months validity)',
                'University acceptance/admission letter',
                'Conference invitation letter (for attendees)',
                'Proof of financial support or sponsorship',
                'Academic transcripts & certificates',
                'Travel insurance coverage',
                'Accommodation confirmation',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-300">•</span> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] p-4 rounded-r-lg">
            <p className="text-xs text-[#92400E] leading-relaxed">
              💡 <strong>Expert Tips for Higher Approval:</strong> Apply 8-12 weeks before your course/event starts. Ensure your financial documents show sufficient funds for tuition and living expenses. Prepare a compelling Statement of Purpose explaining your academic goals and intent to return home.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const VisaApplicationForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const visaType: string = (location.state as { visaType?: string })?.visaType ?? 'Individual';
  const isBusiness = visaType.toLowerCase().includes('business');
  const isStudent = visaType.toLowerCase().includes('student');
  const isFamily = visaType.toLowerCase().includes('family') || visaType.toLowerCase().includes('group');

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    mobileNumber: '',
    email: '',
    destinationCountry: '',
    travelDate: '',
    purpose: '',
  });

  const update = (field: keyof FormData, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const canContinueStep1 =
    isBusiness ? (formData.fullName && formData.companyName && formData.designation && formData.businessEmail && formData.mobileNumber) :
      isStudent ? (formData.fullName && formData.mobileNumber && formData.email) :
        isFamily ? (formData.fullName && formData.mobileNumber && formData.email) :
          (formData.fullName && formData.mobileNumber && formData.email && formData.currentCity && formData.country);

  const canContinueStep2 =
    isBusiness ? (formData.destinationCountry && formData.purpose && formData.travelDate) :
      isStudent ? (formData.destinationCountry && formData.visaSubtype && formData.intakeDate) :
        isFamily ? (formData.destinationCountry && formData.travelDate && formData.numAdults && formData.numChildren) :
          (formData.destinationCountry && formData.travelDate && formData.purpose);

  const canContinueStep3 =
    isBusiness ? (formData.invitationLetter && formData.previousTravelHistory) :
      isStudent ? (formData.admissionLetterAvailable && formData.sponsorDetails) :
        isFamily ? (formData.holdValidPassports && formData.previousRefusals) :
          (formData.employmentStatus && formData.travelHistory);

  const canContinue =
    currentStep === 1 ? canContinueStep1 :
      currentStep === 2 ? canContinueStep2 :
        currentStep === 3 ? canContinueStep3 : true;

  const handleContinue = () => {
    if (currentStep < 4) setCurrentStep((s) => (s + 1) as Step);
  };
  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => (s - 1) as Step);
    else navigate('/visa');
  };

  //   const handleSubmit = async () => {
  //   try {
  //     const response = await fetch("http://localhost:5006/api/visa/apply", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(formData),
  //     });

  //     const data = await response.json();

  //     console.log("Response:", data);

  //     setSubmitted(true); // ✅ only after success
  //   } catch (error) {
  //     console.error("Error submitting visa:", error);
  //   }
  // };




  // const handleSubmit = async () => {
  //   try {
  //     const response = await fetch("http://localhost:5014/api/visa/apply", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(formData),
  //     });

  //     const data = await response.json();

  //     if (response.ok) {
  //       console.log("Saved:", data);

  //       // ✅ ONLY AFTER SUCCESS
  //       setSubmitted(true);
  //     } else {
  //       console.error("Failed:", data);
  //       alert("Failed to submit application");
  //     }
  //   } catch (error) {
  //     console.error("Error:", error);
  //     alert("Server error");
  //   }
  // };


  const handleSubmit = async () => {
  try {
    const response = await fetch("http://localhost:5014/api/visa/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...formData,
        visaType: visaType.toUpperCase(), 
      }),
    });

    const data = await response.json();

    if (response.ok) {
      setSubmitted(true);
    } else {
      alert("Failed to submit");
      console.error(data);
    }
  } catch (error) {
    console.error(error);
    alert("Server error");
  }
};


  // const handleSubmit = () => {
  //   setSubmitted(true);
  // };


  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] py-16 px-4">
        <div className="max-w-[1000px] mx-auto">
          {/* Stepper (all completed) */}
          <div className="max-w-[800px] mx-auto mb-16">
            <VisaProcessStepper currentStep={4} visaType={visaType} />
          </div>

          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-8 md:p-16 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-green-500" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Application Submitted Successfully!</h2>
            <p className="text-gray-500 text-lg mb-12">
              Thank you for choosing us. Our visa experts will review your application shortly.
            </p>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {[
                { title: 'Free Eligibility Check', desc: 'Get your visa eligibility assessed at no cost', icon: '✅' },
                { title: 'Document Checklist in 24 Hours', desc: 'Receive a personalized document checklist within a day', icon: '📄' },
                { title: 'End-to-End Visa Support', desc: 'Complete assistance throughout the visa process', icon: '🛡️' },
                { title: 'Dedicated Case Manager', desc: 'Your personal expert to guide you every step', icon: '👥' },
              ].map((item, idx) => (
                <div key={idx} className="bg-[#F8FAFF] rounded-2xl p-6 flex items-start gap-4 text-left border border-blue-50">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
                    <span className="text-xl">{item.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Next Steps */}
            <div className="bg-[#EBFFF4] rounded-2xl p-8 mb-8 text-left border border-green-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">What happens next?</h3>
              <div className="space-y-4 max-w-xl mx-auto">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
                    <Check size={12} />
                  </div>
                  <span className="text-gray-700 font-medium">Our visa expert will contact you within 24 hours</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
                    <Check size={12} />
                  </div>
                  <span className="text-gray-700 font-medium">You'll receive a detailed document checklist</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white">
                    <Check size={12} />
                  </div>
                  <span className="text-gray-700 font-medium">We'll guide you through every step of the application</span>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <button className="bg-[#25D366] text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#1ebd5e] transition-all shadow-lg">
                  <span className="text-xl">💬</span> Talk to Visa Expert on WhatsApp
                </button>
              </div>
            </div>

            <button
              onClick={() => navigate('/visa')}
              className="text-[#1F2A6B] font-bold py-2 px-4 hover:underline"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20">
      {/* Header */}
      <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
        <div className="w-full max-w-[1400px] mx-auto px-10">
          <h1 className="text-white text-[19px] font-bold tracking-wide">
            Complete Visa Process Guide
          </h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-10 pt-5 pb-1">
        <div className="flex items-center gap-2 text-sm">
          <ChevronLeft size={16} className="text-gray-400 cursor-pointer" onClick={() => navigate(-1)} />
          <span
            className="text-[#4F8AFF] font-medium cursor-pointer hover:underline"
            onClick={() => navigate('/')}
          >
            Home
          </span>
          <span className="text-gray-400">›</span>
          <span
            className="text-[#4F8AFF] font-medium cursor-pointer hover:underline"
            onClick={() => navigate('/visa')}
          >
            Visa
          </span>
          <span className="text-gray-400">›</span>
          <span className="text-gray-600 font-medium">
            {currentStep === 1 ? (isBusiness ? 'Business information' : isStudent ? 'Personal details' : 'Personal information') :
              currentStep === 2 ? (isBusiness ? 'Travel Details' : isStudent ? 'Visa Details' : 'Travel Details') :
                currentStep === 3 ? 'Additional Information' : 'Review Your Information'}
          </span>
        </div>
      </div>

      {/* Stepper */}
      <div className="max-w-[800px] mx-auto px-6">
        <VisaProcessStepper currentStep={currentStep} visaType={visaType} />
      </div>

      {/* Content */}
      <main className="max-w-[1400px] mx-auto px-10">
        <div
          className={`grid gap-8 ${currentStep === 4 ? 'grid-cols-1 max-w-[720px] mx-auto' : 'grid-cols-1 lg:grid-cols-[1fr_320px]'}`}
        >
          {/* Form card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            {currentStep === 1 && <Step1 data={formData} update={update} visaType={visaType} />}
            {currentStep === 2 && <Step2 data={formData} update={update} visaType={visaType} />}
            {currentStep === 3 && <Step3 data={formData} update={update} visaType={visaType} />}
            {currentStep === 4 && <Step4 data={formData} visaType={visaType} />}
          </div>

          {/* Assistance card — only on steps 1–3 */}
          {currentStep !== 4 && (
            <div>
              <AssistanceCard />
            </div>
          )}
        </div>

        {/* Navigation */}
        <div
          className={`flex justify-between mt-8 ${currentStep === 4 ? 'max-w-[720px] mx-auto' : ''}`}
        >
          <button
            onClick={handleBack}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Back
          </button>

          {currentStep < 4 ? (
            <button
              onClick={handleContinue}
              disabled={!canContinue}
              className={`px-8 py-2.5 rounded-lg text-sm font-bold text-white transition-all ${canContinue
                  ? 'bg-[#1F2A6B] hover:bg-[#162055] shadow hover:-translate-y-0.5'
                  : 'bg-gray-300 cursor-not-allowed'
                }`}
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 rounded-lg text-sm font-bold text-white bg-[#1F2A6B] hover:bg-[#162055] shadow hover:-translate-y-0.5 transition-all"
            >
              Submit your Application
            </button>
          )}
        </div>
      </main>

      <div className="mt-20">
        <Footer />
      </div>
    </div>
  );
};

export default VisaApplicationForm;

import React from "react";
import { Check } from 'lucide-react';

interface VisaProcessStepperProps {
    currentStep?: number;
}

const STEPS = [
    { id: 1, label: 'Eligibility' },
    { id: 2, label: 'Documents' },
    { id: 3, label: 'Form' },
    { id: 4, label: 'Appointment' },
    { id: 5, label: 'Payment' },
    { id: 6, label: 'Tracking' },
    { id: 7, label: 'Decision' },
];

const VisaProcessStepper = ({ currentStep = 1 }: VisaProcessStepperProps) => {
    return (
        <div className="w-full py-8">
            <div className="flex items-center justify-between relative max-w-[800px] mx-auto">
                {/* Connecting Line Background */}
                <div className="absolute top-[18px] left-0 w-full h-[2px] bg-gray-200 -z-10" />

                {/* Active Line Progress (simplified for step 1, can be dynamic) */}
                <div
                    className="absolute top-[18px] left-0 h-[2px] bg-blue-600 -z-0 transition-all duration-300"
                    style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                />

                {STEPS.map((step) => {
                    const isCompleted = step.id < currentStep;
                    const isCurrent = step.id === currentStep;

                    return (
                        <div key={step.id} className="flex flex-col items-center gap-2 bg-[#F7F8FA] px-2 z-10">
                            <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-200
                                ${isCompleted
                                        ? 'bg-green-500 border-green-500 text-white'
                                        : isCurrent
                                            ? 'bg-[#00C261] border-[#00C261] text-white ring-4 ring-green-100' // Using exact green from screenshot
                                            : 'bg-gray-100 border-gray-200 text-gray-400'
                                    }`}
                            >
                                {isCompleted ? <Check size={16} /> : (isCurrent ? <Check size={16} /> : step.id)}
                            </div>
                            <span
                                className={`text-[11px] font-medium tracking-wide uppercase
                                ${isCurrent ? 'text-[#101828]' : 'text-gray-400'}
                                `}
                            >
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default VisaProcessStepper;

import SignupStep1 from '../../features/authentication/components/SignupStep1';
import SignupStep2 from '../../features/authentication/components/SignupStep2';
import { useState } from 'react';

const SignupPage = () => {
    const [step, setStep] = useState<1 | 2>(1);
    const [step1Data, setStep1Data] = useState<any>(null);

    if (step === 1) {
        return (
            <SignupStep1
                onNext={(data) => {
                    setStep1Data(data);
                    setStep(2);
                }}
                onNavigateToLogin={() => window.location.href = '/login'}
            />
        );
    }

    return (
        <SignupStep2
            step1Data={step1Data}
            onSuccess={() => window.location.href = '/login'}
        />
    );
};

export default SignupPage;

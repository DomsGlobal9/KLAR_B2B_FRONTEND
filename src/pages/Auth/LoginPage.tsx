import LoginForm from '../../features/authentication/components/LoginForm';

const LoginPage = () => {
    return <LoginForm onNavigateToSignup={() => window.location.href = '/signup'} onLoginSuccess={() => window.location.href = '/dashboard'} />;
};

export default LoginPage;

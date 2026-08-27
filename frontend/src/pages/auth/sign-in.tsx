import SignInForm from '@/modules/auth/forms/sign-in';

const SignIn = () => {
  return (
    <div className="w-full max-w-xl">
      <div className="mb-5 text-center text-sm">
        <h1 className="text-lg font-bold">Sign In</h1>
        <p>Enter your credentials to access your account.</p>
      </div>
      <SignInForm />
    </div>
  );
};

export default SignIn;

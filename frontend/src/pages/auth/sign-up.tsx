import SignUpForm from '@/modules/auth/forms/sign-up';

const SignUp = () => {
  return (
    <div className="w-full max-w-xl">
      <div className="mb-5 text-center text-sm">
        <h1 className="text-lg font-bold">Sign Up</h1>
        <p>Create a new account to continue.</p>
      </div>
      <SignUpForm />
    </div>
  );
};

export default SignUp;

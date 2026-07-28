import SignInForm from "@/modules/auth/forms/sign-in";

const SignIn = () => {
  return (
    <div className="max-w-xl w-full">
      <div className="text-center text-sm mb-5">
        <h1 className="text-lg font-bold">Sign In</h1>
        <p>Enter your credentials to access your account.</p>
      </div>
      <SignInForm />
    </div>
  );
};

export default SignIn;

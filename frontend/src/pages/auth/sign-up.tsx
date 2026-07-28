import SignUpForm from "@/modules/auth/forms/sign-up";

const SignUp = () => {

  return (
    <div className="max-w-xl w-full">
      <div className="text-center text-sm mb-5">
        <h1 className="text-lg font-bold">Sign Up</h1>
        <p>Create a new account to continue.</p>
      </div>
     <SignUpForm/>
    </div>
  );
};

export default SignUp;

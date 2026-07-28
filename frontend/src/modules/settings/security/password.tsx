import { Button } from "@/components/ui/button";
import { Check, CheckCircle2, X } from "lucide-react";
import { useState } from "react";
import FormInput from "@/components/form/form-input";
import LoadingButton from "@/components/loading-button";

const Password = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: "", color: "" };
    if (password.length < 6)
      return { strength: 25, label: "Weak", color: "bg-red-500" };
    if (password.length < 10)
      return { strength: 50, label: "Fair", color: "bg-orange-500" };
    if (password.length < 14)
      return { strength: 75, label: "Good", color: "bg-yellow-500" };
    return { strength: 100, label: "Strong", color: "bg-green-500" };
  };

  const passwordStrength = getPasswordStrength(newPassword);
  const passwordsMatch =
    newPassword === confirmPassword && newPassword.length > 0;

  const handlePasswordUpdate = () => {
    // Handle password update logic
    console.log("Password updated");
  };

  const handlePasswordReset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="space-y-4">
      <FormInput
        label="Current Password"
        name="current-password"
        type="password"
      />
      <div className="space-y-2">
        <FormInput
          label="New Password"
          id="new-password"
          name="new-password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          type="password"
        />
        {newPassword.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Password strength</span>
              <span
                className={`font-medium ${
                  passwordStrength.strength === 100
                    ? "text-green-600"
                    : passwordStrength.strength === 75
                      ? "text-yellow-600"
                      : passwordStrength.strength === 50
                        ? "text-orange-600"
                        : "text-red-600"
                }`}
              >
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                style={{ width: `${passwordStrength.strength}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <div className="relative">
        <FormInput
          label="Confirm Password"
          name="confirm-password"
          type="password"
          id="confirm-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
        />
        {confirmPassword.length > 0 && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {passwordsMatch ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <X className="w-4 h-4 text-red-600" />
            )}
          </div>
        )}
      </div>

      {/* <div className="space-y-2">
        <Label htmlFor="new-password" className="text-sm font-medium">
          New Password
        </Label>
        <Input
          type="password"
          id="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter your new password"
          className="h-11 rounded-lg"
        />
        {newPassword.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Password strength</span>
              <span
                className={`font-medium ${
                  passwordStrength.strength === 100
                    ? "text-green-600"
                    : passwordStrength.strength === 75
                      ? "text-yellow-600"
                      : passwordStrength.strength === 50
                        ? "text-orange-600"
                        : "text-red-600"
                }`}
              >
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                style={{ width: `${passwordStrength.strength}%` }}
              />
            </div>
          </div>
        )}
      </div> */}

      {/* <div className="space-y-2">
        <Label htmlFor="confirm-password" className="text-sm font-medium">
          Confirm New Password
        </Label>
        <div className="relative">
          <Input
            type="password"
            id="confirm-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your new password"
            className="h-11 rounded-lg pr-10"
          />
          {confirmPassword.length > 0 && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {passwordsMatch ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <X className="w-4 h-4 text-red-600" />
              )}
            </div>
          )}
        </div>
      </div> */}

      <div className="flex items-center gap-2 pt-3 border-t border-t-muted">
        <Button
          variant="outline"
          className="gap-2 cursor-pointer"
          onClick={handlePasswordReset}
        >
          Cancel
        </Button>
        <LoadingButton
          onClick={handlePasswordUpdate}
          disabled={
            !currentPassword ||
            !passwordsMatch ||
            passwordStrength.strength < 50
          }
        >
          <CheckCircle2 size={16} />
          Update Password
        </LoadingButton>
      </div>
    </div>
  );
};

export default Password;

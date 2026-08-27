import FormInput from '@/components/form/form-input';
import LoadingButton from '@/components/loading-button';
import { Button } from '@/components/ui/button';
import { Trash } from 'iconsax-reactjs';
import { Check, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';

const Password = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: '', color: '' };
    if (password.length < 6)
      return { strength: 25, label: 'Weak', color: 'bg-red-500' };
    if (password.length < 10)
      return { strength: 50, label: 'Fair', color: 'bg-orange-500' };
    if (password.length < 14)
      return { strength: 75, label: 'Good', color: 'bg-yellow-500' };
    return { strength: 100, label: 'Strong', color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength(newPassword);
  const passwordsMatch =
    newPassword === confirmPassword && newPassword.length > 0;

  const handlePasswordUpdate = () => {
    console.log('Password updated');
  };

  const handlePasswordReset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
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
                    ? 'text-green-600'
                    : passwordStrength.strength === 75
                      ? 'text-yellow-600'
                      : passwordStrength.strength === 50
                        ? 'text-orange-600'
                        : 'text-red-600'
                }`}
              >
                {passwordStrength.label}
              </span>
            </div>
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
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
          <div className="absolute top-1/2 right-3 -translate-y-1/2">
            {passwordsMatch ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <X className="h-4 w-4 text-red-600" />
            )}
          </div>
        )}
      </div>

      <div className="border-t-muted flex items-center gap-2 border-t pt-3">
        <Button
          variant="outline"
          className="flex cursor-pointer gap-2"
          onClick={handlePasswordReset}
        >
          <Trash aria-hidden="true" size={24} className="-mt-1" />
          Discard changes
        </Button>
        <LoadingButton
          onClick={handlePasswordUpdate}
          className="flex gap-2 text-white"
          disabled={
            !currentPassword ||
            !passwordsMatch ||
            passwordStrength.strength < 50
          }
        >
          <CheckCircle2 size={24} className="-mt-1" />
          Update Password
        </LoadingButton>
      </div>
    </div>
  );
};

export default Password;

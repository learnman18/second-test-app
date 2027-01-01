
import { useState } from 'react';
import { useChangePassword } from '../../hooks/useChangePassword';

const ChangePassword = () => {

  //password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const changePasswordMutation = useChangePassword();

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Please fill all password fields');
      return;
    }

    if (newPassword.length < 6) {
      alert('New password must contain at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('New password and confirm password do not match');
      return;
    }

    if (currentPassword === newPassword) {
      alert('New password must be different from current password');
      return;
    }

    changePasswordMutation.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      }
    );
  };

  const passwordStrength = [
    newPassword.length >= 8, //conditon 1
    /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword), //consition 2
    /\d/.test(newPassword), //condition 3
    /[^A-Za-z0-9]/.test(newPassword), //condition 4
  ].filter(Boolean).length;
  //ilter(Boolean).length returns the count of truthy values in the array. it will check each and everything suppose the value of newPassword="Hello@123"
  //it will check newPassword.length >= 8 --> yes it will return first (true) then it will check next condition, /[A-Z]/.test(newPassword) --> Yes retunr (true)
  //&& /[a-z]/.test(newPassword) --> Yes retunr (true), so we total two trues now next is , /\d/.test(newPassword) --> Yes return (true),
  //[^A-Za-z0-9]/.test(newPassword) --> last conditon checks if values contains anything apart from numbers and alpahabates so (^) in this condition
  //it means apart from A-Za-z0-9 (numbers and digits) so yes as per the last conditon newPassword containe (@) so condition passes. Now we have
  //all four conditions returend true, filter(Boolean).length would return only the truthy values, values.filter(Boolean) is same as values.filter((value) => Boolean(value))

  const strengthLabel = [
    'Weak',
    'Weak',
    'Fair',
    'Good',
    'Strong',
  ][passwordStrength];

  return (
    <section className="change-password-section">
      <h2>Change Password</h2>

      <div>
        <label htmlFor="currentPassword">Current Password</label>
        <input
          id="currentPassword"
          type={showCurrentPassword ? 'text' : 'password'}
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          disabled={changePasswordMutation.isPending}
        />
        <button
          type="button"
          onClick={() => setShowCurrentPassword((prev) => !prev)}
          aria-label={showConfirmPassword ? 'Hide current password' : 'Show current password'}
        >
          {showCurrentPassword ? 'Hide' : 'Show'}
        </button>
      </div>

      <div>
        <label htmlFor="newPassword">New Password</label>
        <input
          id="newPassword"
          type={showNewPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          disabled={changePasswordMutation.isPending}
        />
        <button
          type="button"
          onClick={() => setShowNewPassword((prev) => !prev)}
          aria-label={showConfirmPassword ? 'Hide current password' : 'Show current password'}
        >
          {showNewPassword ? 'Hide' : 'Show'}
        </button>
      </div>

      <div>
        <label htmlFor="confirmPassword">Confirm New Password</label>
        <input
          id="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={changePasswordMutation.isPending}
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword((prev) => !prev)}
          aria-label={showConfirmPassword ? 'Hide current password' : 'Show current password'}
        >
          {showConfirmPassword ? 'Hide' : 'Show'}
        </button>
      </div>
      {newPassword && (
        <div className="password-strength">
          <p>Password strength: {strengthLabel}</p>

          <div className="strength-bars">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`strength-bar ${passwordStrength >= level
                  ? `strength-${strengthLabel.toLowerCase()}`
                  : ''
                  }`}
              />
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleChangePassword}
        disabled={changePasswordMutation.isPending}
      >
        {changePasswordMutation.isPending
          ? 'Changing Password...'
          : 'Change Password'}
      </button>

      {changePasswordMutation.isSuccess && (
        <p role="status">
          {changePasswordMutation.data.message}
        </p>
      )}

      {changePasswordMutation.isError && (
        <p role="alert">
          {changePasswordMutation.error.message}
        </p>
      )}
    </section>
  )
}

export default ChangePassword;
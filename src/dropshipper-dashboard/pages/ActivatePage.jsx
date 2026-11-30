import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { AuthPageShell } from '../components/layout/AuthPageShell';
import { dropshipperAuthService } from '../services/dropshipperAuthService';
import { Eye, EyeOff } from 'lucide-react';

function parseIdentifier(raw) {
  const value = String(raw || '').trim();
  if (!value) return {};
  if (value.includes('@')) return { email: value.toLowerCase() };
  const digits = value.replace(/\D/g, '').slice(-10);
  if (digits.length === 10) return { phone: digits };
  return {};
}

/**
 * After admin approves a paid registration:
 * 1) Enter email OR phone
 * 2) OTP + create password
 * 3) Login
 */
export const ActivatePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preset =
    searchParams.get('email') || searchParams.get('phone') || '';

  const [identifier, setIdentifier] = useState(preset);
  const [step, setStep] = useState('id');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [debugOtp, setDebugOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const sendOtp = async (opts) => {
    setError('');
    setSuccess('');
    setDebugOtp(null);

    const parsed = parseIdentifier(identifier);
    if (!parsed.email && !parsed.phone) {
      setError('Enter your registered email or 10-digit phone number.');
      return false;
    }

    setLoading(true);
    try {
      const data = await dropshipperAuthService.sendActivationOtp(parsed);
      setSuccess(data?.message || 'OTP sent to your registered email.');
      if (data?.debugOtp) setDebugOtp(String(data.debugOtp));
      setStep('otp');
      return true;
    } catch (err) {
      const msg =
        err?.message ||
        'Could not send OTP. Admin must approve your paid request first.';
      const alreadyCooling =
        err?.status === 429 ||
        err?.code === 'OTP_RESEND_COOLDOWN' ||
        /wait|cooldown|already/i.test(String(msg));
      if (!opts?.advanceOnlyOnSuccess && alreadyCooling) {
        setSuccess('OTP was already sent. Enter it below (check your email).');
        setStep('otp');
        setError('');
        return true;
      }
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    await sendOtp();
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsed = parseIdentifier(identifier);
    if (!parsed.email && !parsed.phone) {
      setError('Enter your registered email or phone.');
      return;
    }
    if (!otp.trim()) {
      setError('Enter the OTP from your email.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await dropshipperAuthService.completeActivation({
        ...parsed,
        otp: otp.trim(),
        password,
        confirmPassword,
      });
      setSuccess(
        data?.message ||
          'Account activated. Your subscription has started. Please login.'
      );
      setTimeout(() => {
        navigate('/dropshipper/login', {
          replace: true,
          state: { email: parsed.email || '', phone: parsed.phone || '' },
        });
      }, 1000);
    } catch (err) {
      setError(err?.message || 'Activation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell>
      <div className="max-w-md mx-auto w-full space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-[#EDE7DD]">
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold text-[#14120F]">
            Activate Account
          </h1>
          <p className="mt-2 text-xs text-stone-500">
            After admin approval: verify OTP from email, then create your login password.
          </p>
        </div>

        {error ? (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {success}
          </div>
        ) : null}
        {debugOtp ? (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            Dev OTP: <strong>{debugOtp}</strong>
          </div>
        ) : null}

        {step === 'id' ? (
          <form className="space-y-4" onSubmit={handleContinue}>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Email or phone
              </label>
              <Input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9876543210"
                disabled={loading}
                autoComplete="username"
                className="bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743]"
                required
              />
              <p className="mt-1 text-[11px] text-stone-400">
                Use the same email or mobile from registration.
              </p>
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#14120F] hover:bg-[#2b2723] text-white"
            >
              {loading ? 'Sending…' : 'Continue'}
            </Button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                const parsed = parseIdentifier(identifier);
                if (!parsed.email && !parsed.phone) {
                  setError('Enter your registered email or 10-digit phone number.');
                  return;
                }
                setError('');
                setSuccess('Enter the OTP you already received, then create a password.');
                setStep('otp');
              }}
              className="w-full text-xs text-[#D1A743] font-semibold hover:underline"
            >
              I already have an OTP
            </button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={handleComplete}>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Email or phone
              </label>
              <Input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={loading}
                className="bg-[#FAF7F2] border-[#EDE7DD]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                OTP
              </label>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP from email"
                disabled={loading}
                className="bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743]"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Create password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  disabled={loading}
                  className="bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743] pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Confirm password
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  disabled={loading}
                  className="bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743] pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#14120F] hover:bg-[#2b2723] text-white"
            >
              {loading ? 'Activating…' : 'Verify OTP & create login'}
            </Button>
            <div className="flex flex-col gap-2 text-center text-xs">
              <button
                type="button"
                disabled={loading}
                onClick={() => sendOtp({ advanceOnlyOnSuccess: true })}
                className="text-[#D1A743] font-semibold hover:underline"
              >
                Resend OTP
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setStep('id');
                  setError('');
                  setSuccess('');
                }}
                className="text-stone-500 hover:underline"
              >
                Change email / phone
              </button>
            </div>
          </form>
        )}

        <div className="text-center text-xs text-stone-500 space-y-1">
          <p>
            <Link to="/dropshipper/login" className="text-[#D1A743] font-semibold hover:underline">
              Already activated? Login
            </Link>
            {' · '}
            <Link to="/dropshipper/register" className="text-[#D1A743] font-semibold hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </AuthPageShell>
  );
};

export default ActivatePage;

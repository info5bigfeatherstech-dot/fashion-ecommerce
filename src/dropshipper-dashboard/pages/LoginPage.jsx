import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { AuthPageShell } from '../components/layout/AuthPageShell';
import { setDropshipperSession } from '../lib/api';
import { dropshipperAuthService } from '../services/dropshipperAuthService';
import { Eye, EyeOff, Sparkles } from 'lucide-react';

/**
 * Dropshipper portal login — email/phone + password created during activation.
 */
export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location?.state?.from?.pathname || '/dropshipper/products';

  const [identifier, setIdentifier] = useState(
    location.state?.email || location.state?.phone || ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const id = identifier.trim();
    if (!id || !password) {
      setError('Enter email/phone and password.');
      return;
    }

    const body = { password };
    if (id.includes('@')) body.email = id;
    else body.phone = id.replace(/\D/g, '').slice(-10);

    setLoading(true);
    try {
      const data = await dropshipperAuthService.login(body);
      const accessToken =
        data.accessToken || data.data?.accessToken || data.token || null;
      const refreshToken = data.refreshToken || data.data?.refreshToken || null;

      if (!accessToken) {
        setError('Login succeeded but no access token returned.');
        return;
      }

      setDropshipperSession({
        accessToken,
        refreshToken,
        dropshipper: data.dropshipper || data.data?.dropshipper || data.user,
      });

      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err?.message ||
          'Login failed. Activate your account after admin approval first.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell>
      <div className="max-w-md mx-auto w-full mt-4 sm:mt-8 space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-[#EDE7DD]">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#14120F] text-[#D1A743] border border-[#EDE7DD] shadow-sm mb-3">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-serif font-bold tracking-tight text-[#14120F]">
            FabUniqo Dropshipper Login
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Use email/phone & password created after admin approval & OTP activation
          </p>
        </div>

        {error ? (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            {error}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleLoginSubmit}>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Email or phone
            </label>
            <Input
              type="text"
              required
              autoComplete="username"
              placeholder="you@example.com or 9876543210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743] pr-10"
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

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#14120F] hover:bg-[#2b2723] text-white font-medium rounded-xl shadow-sm transition-colors"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <div className="pt-2 border-t border-[#EDE7DD] text-center space-y-2 text-xs">
          <p className="text-stone-600">
            Admin approved you?{' '}
            <Link to="/dropshipper/activate" className="text-[#D1A743] font-semibold hover:underline">
              Activate with OTP
            </Link>
          </p>
          <p className="text-stone-600">
            New partner?{' '}
            <Link to="/dropshipper/register" className="text-[#D1A743] font-semibold hover:underline">
              Register & pay
            </Link>
            {' · '}
            <Link to="/dropshipper/register?mode=status" className="text-stone-500 hover:text-stone-800 hover:underline">
              Check Status
            </Link>
          </p>
        </div>
      </div>
    </AuthPageShell>
  );
};

export default LoginPage;

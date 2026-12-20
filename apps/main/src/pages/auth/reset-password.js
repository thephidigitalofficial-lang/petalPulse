import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useResetPasswordMutation } from '@/store/services/authApi';

export default function ResetPassword() {
  const router = useRouter();
  const { token } = router.query;

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (router.isReady && !token) {
      router.replace('/auth/forgot-password');
    }
  }, [router.isReady, token, router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.password || !form.confirm) {
      setError('Both fields are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await resetPassword({ token, password: form.password }).unwrap();
      setSuccess(true);
      setTimeout(() => router.push('/auth/login'), 2500);
    } catch (err) {
      setError(err?.data?.message || 'Invalid or expired reset link. Please request a new one.');
    }
  };

  return (
    <>
      <Head>
        <title>Reset Password — PetalPulse</title>
      </Head>

      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.625, 0.05, 0, 1] }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="flex justify-center mb-10">
            <Link href="/">
              <Image src="/logo/4.png" alt="PetalPulse" width={140} height={56} style={{ objectFit: 'contain' }} />
            </Link>
          </div>

          <h1 className="!text-5xl !font-light !text-center tracking-tight text-black mb-1" style={{ fontFamily: '"Burgundia", serif' }}>
            New password
          </h1>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="!mt-12 text-center"
              >
                <div className="flex justify-center mb-6">
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f4f6e8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                </div>
                <p className="text-sm text-black/60 leading-relaxed">
                  Your password has been reset. Redirecting you to sign in…
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-4 !mt-12"
              >
                <Field
                  label="New password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                />
                <Field
                  label="Confirm password"
                  name="confirm"
                  type="password"
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="Repeat your new password"
                />

                {error && (
                  <p className="text-xs text-red-500 -mt-1">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ all: 'unset', display: 'block', width: '100%', marginTop: '0.5rem', padding: '0.875rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: '#92A31F', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'opacity 0.2s', boxSizing: 'border-box' }}
                >
                  {isLoading ? 'Saving…' : 'Set new password'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {!success && (
            <p className="!mt-8 text-center text-sm text-black/40">
              Remember it?{' '}
              <Link href="/auth/login" className="text-black underline underline-offset-2">
                Sign in
              </Link>
            </p>
          )}
        </motion.div>
      </div>
    </>
  );
}

function Field({ label, name, type, value, onChange, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-medium tracking-widest uppercase text-black/50">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border-b border-black/15 py-2.5 text-sm text-black placeholder-black/25 bg-transparent focus:border-black/40 transition-colors duration-200"
        style={{ outline: 'none', WebkitAppearance: 'none' }}
      />
    </div>
  );
}

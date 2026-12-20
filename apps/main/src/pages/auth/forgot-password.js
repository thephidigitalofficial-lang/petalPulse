import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useForgotPasswordMutation } from '@/store/services/authApi';

export default function ForgotPassword() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    try {
      await forgotPassword({ email }).unwrap();
      setSent(true);
    } catch (err) {
      setError(err?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <Head>
        <title>Forgot Password — PetalPulse</title>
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
            Forgot password
          </h1>

          <AnimatePresence mode="wait">
            {sent ? (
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
                <p className="text-sm text-black/60 leading-relaxed mb-1">
                  If <span className="text-black font-medium">{email}</span> is registered with us, you'll receive a password reset link shortly.
                </p>
                <p className="text-xs text-black/40 mt-3">Check your spam folder if you don't see it in a few minutes.</p>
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
                <p className="text-sm text-black/40 -mt-2">Enter your account email and we'll send you a link to reset your password.</p>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-medium tracking-widest uppercase text-black/50">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder="jane@example.com"
                    className="w-full border-b border-black/15 py-2.5 text-sm text-black placeholder-black/25 bg-transparent focus:border-black/40 transition-colors duration-200"
                    style={{ outline: 'none', WebkitAppearance: 'none' }}
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-500 -mt-1">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ all: 'unset', display: 'block', width: '100%', marginTop: '0.5rem', padding: '0.875rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: '#92A31F', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'opacity 0.2s', boxSizing: 'border-box' }}
                >
                  {isLoading ? 'Sending…' : 'Send reset link'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="!mt-8 text-center text-sm text-black/40">
            <Link href="/auth/login" className="text-black underline underline-offset-2">
              Back to sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </>
  );
}

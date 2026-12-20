import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useVerifyOtpMutation } from '@/store/services/authApi';
import { setCredentials } from '@/store/slices/authSlice';

const DIGITS = 6;

export default function VerifyOtp() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [verifyOtp, { isLoading }] = useVerifyOtpMutation();

  const { pendingUserId, devOtp } = useSelector((s) => s.auth);

  const [digits, setDigits] = useState(Array(DIGITS).fill(''));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef([]);

  // If no pendingUserId in Redux, try sessionStorage (page refresh case)
  const [resolvedUserId, setResolvedUserId] = useState(null);
  const [resolvedOtp, setResolvedOtp] = useState(null);

  useEffect(() => {
    const uid = pendingUserId || sessionStorage.getItem('pp_pending_uid');
    const otp = devOtp || sessionStorage.getItem('pp_dev_otp');
    if (!uid) {
      router.replace('/auth/login');
      return;
    }
    setResolvedUserId(uid);
    setResolvedOtp(otp);
  }, [pendingUserId, devOtp, router]);

  const focusNext = (index) => {
    if (index < DIGITS - 1) inputRefs.current[index + 1]?.focus();
  };

  const focusPrev = (index) => {
    if (index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleKey = (e, index) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else {
        focusPrev(index);
      }
    } else if (e.key === 'ArrowLeft') {
      focusPrev(index);
    } else if (e.key === 'ArrowRight') {
      focusNext(index);
    }
  };

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    setError('');
    if (val) focusNext(index);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, DIGITS);
    if (!pasted) return;
    const next = Array(DIGITS).fill('');
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, DIGITS - 1)]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length < DIGITS) {
      setError('Enter all 6 digits.');
      return;
    }
    try {
      const res = await verifyOtp({ userId: resolvedUserId, otp }).unwrap();
      dispatch(setCredentials({ token: res.token, user: res.user }));
      setSuccess(true);
      setTimeout(() => router.push('/'), 1200);
    } catch (err) {
      setError(err?.data?.message || 'Invalid or expired OTP.');
      setDigits(Array(DIGITS).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  const fillDevOtp = () => {
    if (!resolvedOtp) return;
    const chars = resolvedOtp.split('').slice(0, DIGITS);
    const next = Array(DIGITS).fill('');
    chars.forEach((c, i) => { next[i] = c; });
    setDigits(next);
  };

  return (
    <>
      <Head>
        <title>Verify OTP — PetalPulse</title>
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

          <h1 className="text-2xl font-light tracking-tight text-black mb-1" style={{ fontFamily: '"Burgundia", serif' }}>
            Enter OTP
          </h1>
          <p className="text-sm text-black/40 mb-8">We sent a 6-digit code to your phone/email.</p>

          {/* Dev OTP hint */}


          <form onSubmit={handleSubmit}>
            {/* 6-digit boxes */}
            <div className="flex gap-3 my-6 justify-center" onPaste={handlePaste}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleChange(e, i)}
                  onKeyDown={(e) => handleKey(e, i)}
                  className="!w-11 !h-12 !flex-none text-center !text-lg font-semibold text-black border border-black/15 focus:border-black/50 transition-colors duration-150 bg-transparent"
                  style={{ outline: 'none', WebkitAppearance: 'none', borderRadius: 0 }}
                />
              ))}
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-red-500 mb-4"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isLoading || success}
              style={{ all: 'unset', display: 'block', width: '100%', padding: '0.875rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: success ? '#6a8a10' : '#92A31F', cursor: isLoading || success ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'background 0.3s, opacity 0.2s', boxSizing: 'border-box' }}
            >
              {success ? 'Verified ✓' : isLoading ? 'Verifying…' : 'Verify'}
            </button>
          </form>

          <p className="!mt-6 text-center text-sm text-black/40">
            <Link href="/auth/login" className="text-black underline underline-offset-2">
              Back to sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </>
  );
}

import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useSignupMutation } from '@/store/services/authApi';
import { setPendingUser } from '@/store/slices/authSlice';

export default function Signup() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [signup, { isLoading }] = useSignupMutation();

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Name, email and password are required.');
      return;
    }
    try {
      const res = await signup(form).unwrap();
      dispatch(setPendingUser({ userId: res.userId, otp: res.otp }));
      router.push('/auth/verify-otp');
    } catch (err) {
      setError(err?.data?.message || 'Signup failed. Please try again.');
    }
  };

  return (
    <>
      <Head>
        <title>Create account — PetalPulse</title>
      </Head>

      <div className="min-h-screen  bg-white flex flex-col items-center justify-center px-4">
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

          <h1 className="!text-5xl   !tracking-tight !text-black mb-1" style={{ fontFamily: '"Burgundia", serif' }}>
            Create account
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 !mt-12">
            <Field label="Full name" name="name" type="text" value={form.name} onChange={handleChange} placeholder="Jane Smith" />
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="jane@example.com" />
            <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 8 characters" />
            <Field label="Phone (optional)" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+1 555 000 0000" />

            {error && (
              <p className="text-xs text-red-500 -mt-1">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{ display: 'block', width: '100%', padding: '0.875rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: '#92A31F', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'opacity 0.2s', fontFamily: 'Manrope, sans-serif', marginTop: '0.5rem' }}
            >
              {isLoading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="!mt-6 text-center text-sm text-black/40">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-black underline underline-offset-2">
              Sign in
            </Link>
          </p>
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

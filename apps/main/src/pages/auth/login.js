import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useLoginMutation } from '@/store/services/authApi';
import { setPendingUser } from '@/store/slices/authSlice';

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }
    try {
      const res = await login(form).unwrap();
      dispatch(setPendingUser({ userId: res.userId, otp: res.otp }));
      router.push('/auth/verify-otp');
    } catch (err) {
      setError(err?.data?.message || 'Invalid email or password.');
    }
  };

  return (
    <>
      <Head>
        <title>Sign in — PetalPulse</title>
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
            Welcome back
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 !mt-12">
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="jane@example.com" />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-medium tracking-widest uppercase text-black/50">Password</label>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Your password"
                className="w-full border-b border-black/15 py-2.5 text-sm text-black placeholder-black/25 bg-transparent focus:border-black/40 transition-colors duration-200"
                style={{ outline: 'none', WebkitAppearance: 'none' }}
              />
              <Link href="/auth/forgot-password" className=" ml-auto  mt-4 text-xs text-black transition-colors duration-200 underline underline-offset-2">Forgot password?</Link>

            </div>


            {error && (
              <p className="text-xs text-red-500 -mt-1">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{ all: 'unset', display: 'block', width: '100%', marginTop: '0.5rem', padding: '0.875rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: '#92A31F', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, transition: 'opacity 0.2s', boxSizing: 'border-box' }}
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="!mt-6 text-center text-sm text-black/40">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-black underline underline-offset-2">
              Create one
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

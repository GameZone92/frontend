import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useWallet } from '../context/WalletContext';
import { Logo } from '../components/Icons';

export default function Auth({ mode }) {
  const isSignup = mode === 'signup';
  const { signIn } = useWallet();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e) {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (isSignup && form.password !== form.confirm) return setError('Passwords do not match.');
    setError('');
    signIn(isSignup && form.name ? form.name : form.email.split('@')[0]);
    navigate('/games');
  }

  return (
    <section className="auth page-top">
      <form className="auth__card card" onSubmit={submit}>
        <Logo size={40} />
        <h1 className="h3">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          Sign in once and play every Gamezone original with one balance, then check any round's result yourself.
        </p>

        {isSignup && (
          <label className="field">
            <span className="field__label">Username</span>
            <input required value={form.name} onChange={update('name')} autoComplete="username" />
          </label>
        )}
        <label className="field">
          <span className="field__label">Email</span>
          <input required type="email" value={form.email} onChange={update('email')} autoComplete="email" />
        </label>
        <label className="field">
          <span className="field__label">Password</span>
          <input
            required
            type="password"
            value={form.password}
            onChange={update('password')}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
        </label>
        {isSignup && (
          <label className="field">
            <span className="field__label">Confirm password</span>
            <input required type="password" value={form.confirm} onChange={update('confirm')} autoComplete="new-password" />
          </label>
        )}
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn--primary btn--block btn--lg" type="submit">
          {isSignup ? 'Create account' : 'Sign in'}
        </button>
        <p className="muted small center">
          {isSignup ? (
            <>Already have an account? <Link className="link" to="/signin">Sign in</Link></>
          ) : (
            <>New here? <Link className="link" to="/signup">Create an account</Link></>
          )}
        </p>
      </form>
    </section>
  );
}

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';
import type { AuthState } from '../hooks/useAuth';

type AuthPageProps = {
  auth: AuthState;
};

export function AuthPage({ auth }: AuthPageProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (auth.status === 'authenticated') {
    return <Navigate to="/books" replace />;
  }

  function switchMode(newMode: 'login' | 'register') {
    setMode(newMode);
    setError('');
    setMessage('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Введите email.');
      return;
    }
    if (password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов.');
      return;
    }

    setPending(true);
    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          navigate('/books', { replace: true });
        } else {
          setMessage('Проверьте почту и подтвердите регистрацию.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (signInError) throw signInError;
        navigate('/books', { replace: true });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка авторизации.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="book-form" style={{ maxWidth: '420px', margin: '40px auto' }}>
      <h2>{mode === 'login' ? 'Вход в библиотеку' : 'Регистрация'}</h2>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          type="button"
          className={mode === 'login' ? 'btn-save' : 'btn-cancel'}
          disabled={pending}
          onClick={() => switchMode('login')}
        >
          Вход
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'btn-save' : 'btn-cancel'}
          disabled={pending}
          onClick={() => switchMode('register')}
        >
          Регистрация
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            disabled={pending}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="auth-password">Пароль</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            disabled={pending}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <p className="error-alert" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p role="status" style={{ color: 'green', fontWeight: 500 }}>
            {message}
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={pending}>
            {pending
              ? 'Подождите...'
              : mode === 'login'
              ? 'Войти'
              : 'Зарегистрироваться'}
          </button>
        </div>
      </form>
    </section>
  );
}

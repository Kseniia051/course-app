import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { supabase } from '../lib/supabase';
import type { AuthState } from '../hooks/useAuth';

type AppLayoutProps = {
  auth: AuthState;
};

export function AppLayout({ auth }: AppLayoutProps) {
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch (err) {
      console.error('Ошибка при выходе:', err);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1 style={{ margin: 0 }}>Личная библиотека</h1>
          <p className="app-description">
            Ваша персональная книжная полка с отметками о чтении, оценками и заметками.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          {auth.status === 'authenticated' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.9rem' }}>
              <span>{auth.session.user.email}</span>
              <button
                type="button"
                className="btn-cancel"
                disabled={signingOut}
                onClick={handleSignOut}
              >
                {signingOut ? 'Выход...' : 'Выйти'}
              </button>
            </div>
          )}

          {auth.status === 'authenticated' && (
            <nav aria-label="Основная навигация">
              <NavLink to="/books" end>Мои книги</NavLink>
              <NavLink to="/books/new">Добавить</NavLink>
            </nav>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

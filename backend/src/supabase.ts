import { createClient } from '@supabase/supabase-js';
import type { PostgrestError } from '@supabase/supabase-js';
import { HttpError } from './summary.js';

const supabaseUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !publishableKey) {
  throw new Error(
    'Отсутствуют обязательные переменные окружения SUPABASE_URL или SUPABASE_PUBLISHABLE_KEY'
  );
}

export const authClient = createClient(supabaseUrl, publishableKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

export function createUserClient(token: string) {
  return createClient(supabaseUrl!, publishableKey!, {
    accessToken: async () => token,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

export function mapSupabaseError(error: PostgrestError): HttpError {
  if (error.code === '23505') {
    return new HttpError(409, 'CONFLICT', 'Запись уже существует');
  }
  if (
    error.code === '23503' ||
    error.code === '23514' ||
    error.code === '22P02'
  ) {
    return new HttpError(
      400,
      'VALIDATION_ERROR',
      'Данные не соответствуют ограничениям базы данных'
    );
  }
  if (error.code === '42501') {
    return new HttpError(403, 'FORBIDDEN', 'Доступ к операции запрещён');
  }

  console.error('Supabase error:', error.code, error.message);
  return new HttpError(500, 'INTERNAL_ERROR', 'Ошибка при обращении к базе данных');
}

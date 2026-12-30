const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...init.headers,
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError(
        401,
        'UNAUTHORIZED',
        'Сессия истекла или недействительна. Пожалуйста, войдите снова.'
      );
    }

    throw new ApiError(
      response.status,
      payload?.error?.code ?? 'API_ERROR',
      payload?.error?.message ?? `Ошибка сервера: ${response.status}`
    );
  }

  return payload.data as T;
}

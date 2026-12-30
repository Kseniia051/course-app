import { authClient } from './supabase.js';
import { HttpError } from './summary.js';
export async function requireUser(request, response, next) {
    const header = request.get('authorization');
    if (!header?.startsWith('Bearer ')) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход в систему'));
        return;
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход в систему'));
        return;
    }
    try {
        const { data, error } = await authClient.auth.getUser(token);
        if (error || !data.user) {
            next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна или истекла'));
            return;
        }
        response.locals.auth = {
            token,
            userId: data.user.id,
        };
        next();
    }
    catch (err) {
        console.error('Auth verification failed:', err);
        next(new HttpError(401, 'UNAUTHORIZED', 'Не удалось проверить сессию'));
    }
}

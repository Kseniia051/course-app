export class HttpError extends Error {
    status;
    code;
    fields;
    constructor(status, code, message, fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }
}
const allowedStatuses = new Set(['to_read', 'reading', 'completed']);
export function parseSummaryFilter(query) {
    const rawStatus = query?.status;
    if (rawStatus === undefined || rawStatus === '' || rawStatus === 'all') {
        return 'all';
    }
    if (typeof rawStatus !== 'string' || !allowedStatuses.has(rawStatus)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Недопустимый параметр status для сводки');
    }
    return rawStatus;
}
export function parseCreateBook(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект');
    }
    const record = value;
    if ('owner_id' in record || 'ownerId' in record) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Контракт не принимает идентификатор владельца');
    }
    const fields = {};
    const title = typeof record.title === 'string' ? record.title.trim() : '';
    if (title.length < 3 || title.length > 100) {
        fields.title = 'Название книги должно содержать от 3 до 100 символов.';
    }
    const author = typeof record.author === 'string' ? record.author.trim() : '';
    if (!author || author.length > 120) {
        fields.author = 'Укажите автора книги (до 120 символов).';
    }
    const genreRaw = typeof record.genre === 'string'
        ? record.genre.trim()
        : typeof record.genreId === 'string'
            ? record.genreId.trim()
            : '';
    if (!genreRaw || genreRaw.length > 50) {
        fields.genre = 'Укажите корректный жанр книги.';
    }
    const status = typeof record.status === 'string' ? record.status : '';
    if (!allowedStatuses.has(status)) {
        fields.status = 'Недопустимый статус чтения.';
    }
    const rating = record.rating;
    if (typeof rating !== 'number' ||
        !Number.isInteger(rating) ||
        rating < 0 ||
        rating > 5) {
        fields.rating = 'Оценка должна быть целым числом от 0 до 5.';
    }
    else if (status === 'completed' && rating < 1) {
        fields.rating = 'Для прочитанной книги необходимо выставить оценку от 1 до 5.';
    }
    const notes = typeof record.notes === 'string' ? record.notes : '';
    if (notes.length > 2000) {
        fields.notes = 'Заметки не должны превышать 2000 символов.';
    }
    if (Object.keys(fields).length > 0) {
        throw new HttpError(400, 'VALIDATION_ERROR', Object.values(fields)[0], fields);
    }
    return {
        genreId: genreRaw,
        title,
        author,
        status: status,
        rating: rating,
        notes,
    };
}
export function calculateBookSummary(items) {
    const total = items.length;
    const completed = items.filter((item) => item.status === 'completed').length;
    const ratedBooks = items.filter((item) => item.rating > 0);
    const averageRating = ratedBooks.length === 0
        ? 0
        : Number((ratedBooks.reduce((sum, item) => sum + item.rating, 0) /
            ratedBooks.length).toFixed(2));
    return {
        total,
        completed,
        averageRating,
    };
}

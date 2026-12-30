import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookSummary } from './summary.js';
test('пустой список книг возвращает нули', () => {
    assert.deepEqual(calculateBookSummary([]), {
        total: 0,
        completed: 0,
        averageRating: 0,
    });
});
test('корректно считает прочитанные книги и среднюю оценку только по оценённым', () => {
    const result = calculateBookSummary([
        { status: 'to_read', rating: 0 },
        { status: 'completed', rating: 5 },
        { status: 'completed', rating: 4 },
        { status: 'reading', rating: 0 },
    ]);
    assert.deepEqual(result, {
        total: 4,
        completed: 2,
        averageRating: 4.5,
    });
});

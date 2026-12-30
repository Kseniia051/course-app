export type ReadingStatus = 'to_read' | 'reading' | 'completed';

export type Book = {
  id: string;
  title: string;
  author: string;
  genre: string;
  genreName: string;
  status: ReadingStatus;
  rating: number;
  notes: string;
  createdAt: string;
};

export type BookDraft = Omit<Book, 'id' | 'genreName'>;

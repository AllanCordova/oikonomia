export const COLLECTIONS = {
  people: "people",
  books: "books",
  loans: "loans",
  basketItems: "basketItems",
  basketDistributions: "basketDistributions",
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

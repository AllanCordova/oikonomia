export const COLLECTIONS = {
  people: "people",
  books: "books",
  loans: "loans",
  basketItems: "basketItems",
  basketDistributions: "basketDistributions",
  basketStock: "basketStock",
  basketBatches: "basketBatches",
  staff: "staff",
} as const;

export const BASKET_STOCK_ID = "current";

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

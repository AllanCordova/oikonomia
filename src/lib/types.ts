export type Person = {
  id: string;
  name: string;
  phone?: string;
  birthDay?: number;
  birthMonth?: number;
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Book = {
  id: string;
  title: string;
  author?: string;
  copies: number;
  available: number;
  createdAt: string;
  updatedAt: string;
};

export type LoanStatus = "open" | "returned";

export type Loan = {
  id: string;
  bookId: string;
  personId: string;
  loanedAt: string;
  dueAt?: string;
  returnedAt?: string;
  status: LoanStatus;
};

export type BasketItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  updatedAt: string;
};

export type BasketDistribution = {
  id: string;
  personId: string;
  distributedAt: string;
  items: Array<{
    basketItemId: string;
    quantity: number;
  }>;
  notes?: string;
};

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

export type StaffRole = "church-admin" | "staff";

export type StaffMember = {
  id: string;
  role: StaffRole;
  email?: string;
};

export type BasketStock = {
  available: number;
};

export type BasketBatchDirection = "in" | "out";

export type BasketBatch = {
  id: string;
  quantity: number;
  direction: BasketBatchDirection;
  note?: string;
  createdAt: Date;
};

export type BasketDistribution = {
  id: string;
  takenByName: string;
  takenAt: Date;
  quantity: number;
  recipientName?: string;
  phone?: string;
  deleted: boolean;
};

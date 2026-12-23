import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { BASKET_STOCK_ID, COLLECTIONS } from "@/lib/collections";
import { getFirebaseDb } from "@/lib/firebase/client";
import type {
  BasketBatch,
  BasketDistribution,
  BasketStock,
  StaffRole,
} from "@/lib/types";

export type DistributionInput = {
  takenByName: string;
  takenAt: Date;
  quantity: number;
  recipientName?: string;
  phone?: string;
};

function asDate(value: unknown): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }

  if (value instanceof Date) {
    return value;
  }

  return new Date();
}

function optionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function distributionPayload(input: DistributionInput) {
  const payload: Record<string, unknown> = {
    takenByName: input.takenByName.trim(),
    takenAt: Timestamp.fromDate(input.takenAt),
    quantity: input.quantity,
    deleted: false,
  };

  const recipientName = optionalText(input.recipientName);
  const phone = optionalText(input.phone);

  if (recipientName) {
    payload.recipientName = recipientName;
  }

  if (phone) {
    payload.phone = phone;
  }

  return payload;
}

export function listenStaffRole(
  uid: string,
  onChange: (role: StaffRole | null) => void,
  onError: () => void,
): Unsubscribe {
  return onSnapshot(
    doc(getFirebaseDb(), COLLECTIONS.staff, uid),
    (snapshot) => {
      const role = snapshot.data()?.role;
      onChange(role === "church-admin" || role === "staff" ? role : null);
    },
    onError,
  );
}

export function listenBasketStock(
  onChange: (stock: BasketStock | null) => void,
  onError: () => void,
): Unsubscribe {
  return onSnapshot(
    doc(getFirebaseDb(), COLLECTIONS.basketStock, BASKET_STOCK_ID),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null);
        return;
      }

      onChange({ available: Number(snapshot.data().available ?? 0) });
    },
    onError,
  );
}

export function listenBasketDistributions(
  onChange: (rows: BasketDistribution[]) => void,
  onError: () => void,
): Unsubscribe {
  const distributionsQuery = query(
    collection(getFirebaseDb(), COLLECTIONS.basketDistributions),
    where("deleted", "==", false),
    orderBy("takenAt", "desc"),
  );

  return onSnapshot(
    distributionsQuery,
    (snapshot) => {
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            takenByName: String(data.takenByName ?? ""),
            takenAt: asDate(data.takenAt),
            quantity: Number(data.quantity ?? 0),
            recipientName: data.recipientName
              ? String(data.recipientName)
              : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            deleted: Boolean(data.deleted),
          };
        }),
      );
    },
    onError,
  );
}

export function listenBasketBatches(
  onChange: (rows: BasketBatch[]) => void,
  onError: () => void,
): Unsubscribe {
  const batchesQuery = query(
    collection(getFirebaseDb(), COLLECTIONS.basketBatches),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    batchesQuery,
    (snapshot) => {
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            quantity: Number(data.quantity ?? 0),
            direction: data.direction === "out" ? "out" : "in",
            note: data.note ? String(data.note) : undefined,
            createdAt: asDate(data.createdAt),
          };
        }),
      );
    },
    onError,
  );
}

export async function createInitialStock(available: number) {
  const db = getFirebaseDb();
  const stockRef = doc(db, COLLECTIONS.basketStock, BASKET_STOCK_ID);

  await runTransaction(db, async (transaction) => {
    const stockSnap = await transaction.get(stockRef);

    if (stockSnap.exists()) {
      throw new Error("STOCK_EXISTS");
    }

    transaction.set(stockRef, {
      available,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function addBasketBatch(
  uid: string,
  quantity: number,
  direction: "in" | "out",
  note?: string,
) {
  const db = getFirebaseDb();
  const stockRef = doc(db, COLLECTIONS.basketStock, BASKET_STOCK_ID);
  const batchRef = doc(collection(db, COLLECTIONS.basketBatches));

  await runTransaction(db, async (transaction) => {
    const stockSnap = await transaction.get(stockRef);

    if (!stockSnap.exists()) {
      throw new Error("STOCK_MISSING");
    }

    const available = Number(stockSnap.data().available ?? 0);
    const nextAvailable =
      direction === "in" ? available + quantity : available - quantity;

    if (nextAvailable < 0) {
      throw new Error("STOCK_LOW");
    }

    const payload: Record<string, unknown> = {
      quantity,
      direction,
      createdAt: serverTimestamp(),
      createdBy: uid,
    };
    const trimmedNote = optionalText(note);

    if (trimmedNote) {
      payload.note = trimmedNote;
    }

    transaction.set(batchRef, payload);
    transaction.update(stockRef, {
      available: nextAvailable,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function createDistribution(uid: string, input: DistributionInput) {
  const db = getFirebaseDb();
  const stockRef = doc(db, COLLECTIONS.basketStock, BASKET_STOCK_ID);
  const distributionRef = doc(collection(db, COLLECTIONS.basketDistributions));

  await runTransaction(db, async (transaction) => {
    const stockSnap = await transaction.get(stockRef);

    if (!stockSnap.exists()) {
      throw new Error("STOCK_MISSING");
    }

    const available = Number(stockSnap.data().available ?? 0);

    if (available < input.quantity) {
      throw new Error("STOCK_LOW");
    }

    transaction.set(distributionRef, {
      ...distributionPayload(input),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: uid,
    });
    transaction.update(stockRef, {
      available: available - input.quantity,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function updateDistribution(
  id: string,
  input: DistributionInput,
) {
  const db = getFirebaseDb();
  const stockRef = doc(db, COLLECTIONS.basketStock, BASKET_STOCK_ID);
  const distributionRef = doc(db, COLLECTIONS.basketDistributions, id);

  await runTransaction(db, async (transaction) => {
    const stockSnap = await transaction.get(stockRef);
    const distributionSnap = await transaction.get(distributionRef);

    if (!stockSnap.exists() || !distributionSnap.exists()) {
      throw new Error("NOT_FOUND");
    }

    const current = distributionSnap.data();

    if (current.deleted) {
      throw new Error("NOT_FOUND");
    }

    const available = Number(stockSnap.data().available ?? 0);
    const previousQuantity = Number(current.quantity ?? 0);
    const nextAvailable = available - (input.quantity - previousQuantity);

    if (nextAvailable < 0) {
      throw new Error("STOCK_LOW");
    }

    transaction.set(distributionRef, {
      ...distributionPayload(input),
      createdAt: current.createdAt,
      createdBy: current.createdBy,
      updatedAt: serverTimestamp(),
    });
    transaction.update(stockRef, {
      available: nextAvailable,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function softDeleteDistribution(id: string) {
  const db = getFirebaseDb();
  const stockRef = doc(db, COLLECTIONS.basketStock, BASKET_STOCK_ID);
  const distributionRef = doc(db, COLLECTIONS.basketDistributions, id);

  await runTransaction(db, async (transaction) => {
    const stockSnap = await transaction.get(stockRef);
    const distributionSnap = await transaction.get(distributionRef);

    if (!stockSnap.exists() || !distributionSnap.exists()) {
      throw new Error("NOT_FOUND");
    }

    const current = distributionSnap.data();

    if (current.deleted) {
      return;
    }

    const available = Number(stockSnap.data().available ?? 0);
    const quantity = Number(current.quantity ?? 0);

    transaction.set(distributionRef, {
      takenByName: current.takenByName,
      takenAt: current.takenAt,
      quantity,
      ...(current.recipientName ? { recipientName: current.recipientName } : {}),
      ...(current.phone ? { phone: current.phone } : {}),
      deleted: true,
      deletedAt: serverTimestamp(),
      createdAt: current.createdAt,
      createdBy: current.createdBy,
      updatedAt: serverTimestamp(),
    });
    transaction.update(stockRef, {
      available: available + quantity,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function softDeleteDistributions(ids: string[]) {
  for (const id of ids) {
    await softDeleteDistribution(id);
  }
}

export function messageForBasketError(error: unknown): string {
  if (error instanceof Error) {
    if (error.message === "STOCK_LOW") {
      return "Não há cestas suficientes.";
    }

    if (error.message === "STOCK_MISSING") {
      return "Cadastre o estoque inicial antes de registrar entregas.";
    }
  }

  return "Não foi possível concluir. Tente de novo.";
}

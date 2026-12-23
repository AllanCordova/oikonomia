import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { COLLECTIONS } from "@/lib/collections";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { StaffMember, StaffRole } from "@/lib/types";

export async function ensureStaffProfile(uid: string, email: string | null) {
  const profileRef = doc(getFirebaseDb(), COLLECTIONS.staff, uid);
  const snapshot = await getDoc(profileRef);

  if (snapshot.exists() || !email) {
    return;
  }

  await setDoc(profileRef, {
    role: "staff",
    email,
    updatedAt: serverTimestamp(),
  });
}

export function listenStaff(
  onChange: (members: StaffMember[]) => void,
  onError: () => void,
): Unsubscribe {
  return onSnapshot(
    collection(getFirebaseDb(), COLLECTIONS.staff),
    (snapshot) => {
      const members = snapshot.docs.map((item) => {
        const data = item.data();
        const role: StaffRole =
          data.role === "church-admin" ? "church-admin" : "staff";

        return {
          id: item.id,
          role,
          email: data.email ? String(data.email) : undefined,
        };
      });

      members.sort((left, right) =>
        (left.email ?? left.id).localeCompare(right.email ?? right.id, "pt-BR"),
      );
      onChange(members);
    },
    onError,
  );
}

export async function updateStaffRole(uid: string, role: StaffRole, email?: string) {
  const payload: Record<string, unknown> = {
    role,
    updatedAt: serverTimestamp(),
  };

  if (email) {
    payload.email = email;
  }

  await updateDoc(doc(getFirebaseDb(), COLLECTIONS.staff, uid), payload);
}

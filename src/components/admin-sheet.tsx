"use client";

import { useEffect, useState } from "react";
import { Shield, ShieldOff } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Toast, useToast } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import { listenStaffRole } from "@/lib/baskets";
import { ensureStaffProfile, listenStaff, updateStaffRole } from "@/lib/staff";
import type { StaffMember } from "@/lib/types";

export function AdminSheet() {
  const { configured, user } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [roleReady, setRoleReady] = useState(false);
  const [members, setMembers] = useState<StaffMember[]>([]);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [pending, setPending] = useState<StaffMember | null>(null);
  const { message: toast, showToast } = useToast();
  const isAdmin = role === "church-admin";

  useEffect(() => {
    if (!configured || !user) {
      return;
    }

    let cancelled = false;
    let unsubRole: (() => void) | undefined;

    void ensureStaffProfile(user.uid, user.email)
      .catch(() => undefined)
      .finally(() => {
        if (cancelled) {
          return;
        }

        unsubRole = listenStaffRole(
          user.uid,
          (nextRole) => {
            setRole(nextRole);
            setRoleReady(true);
          },
          () => {
            setError("Não foi possível carregar as contas.");
            setRoleReady(true);
          },
        );
      });

    return () => {
      cancelled = true;
      unsubRole?.();
    };
  }, [configured, user]);

  useEffect(() => {
    if (!configured || !isAdmin) {
      return;
    }

    const unsubStaff = listenStaff(setMembers, () =>
      setError("Não foi possível carregar as contas."),
    );

    return unsubStaff;
  }, [configured, isAdmin]);

  async function changeRole(member: StaffMember) {
    if (!user || member.id === user.uid) {
      return;
    }

    const nextRole = member.role === "church-admin" ? "staff" : "church-admin";
    setSavingId(member.id);
    setError("");

    try {
      await updateStaffRole(member.id, nextRole, member.email);
      showToast(
        nextRole === "church-admin"
          ? "Conta promovida a administrador."
          : "Conta voltou para equipe.",
      );
    } catch {
      setError("Não foi possível alterar o papel.");
    } finally {
      setSavingId("");
    }
  }

  if (!configured) {
    return (
      <p className="text-sm text-muted">
        Entre com uma conta da igreja para ver a equipe.
      </p>
    );
  }

  if (!roleReady) {
    return <p className="text-sm text-muted">Carregando contas...</p>;
  }

  if (!isAdmin) {
    return (
      <p className="text-sm text-muted">
        Esta tela é só para o administrador.
      </p>
    );
  }

  return (
    <section className="animate-sheet">
      <div className="overflow-x-hidden rounded-xl border border-line bg-panel">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead className="bg-accent-soft text-left text-accent">
            <tr>
              <th className="border-b border-line px-3 py-2 font-medium">E-mail</th>
              <th className="w-40 border-b border-line px-3 py-2 font-medium">Papel</th>
              <th className="w-20 border-b border-line px-3 py-2 font-medium">Ação</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const isSelf = member.id === user?.uid;

              return (
                <tr
                  key={member.id}
                  className="animate-fade border-b border-line last:border-b-0 hover:bg-accent-soft/40"
                >
                  <td className="truncate px-3 py-2">{member.email || "—"}</td>
                  <td className="px-3 py-2">
                    {member.role === "church-admin" ? "Administrador" : "Equipe"}
                  </td>
                  <td className="px-3 py-2">
                    {isSelf ? null : (
                      <Tooltip
                        label={
                          member.role === "church-admin"
                            ? "Remover administrador"
                            : "Tornar administrador"
                        }
                      >
                        <button
                          type="button"
                          aria-label={
                            member.role === "church-admin"
                              ? "Remover administrador"
                              : "Tornar administrador"
                          }
                          disabled={savingId === member.id}
                          onClick={() => setPending(member)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-accent transition hover:scale-105 hover:bg-accent-soft disabled:opacity-40"
                        >
                          {member.role === "church-admin" ? (
                            <ShieldOff size={16} />
                          ) : (
                            <Shield size={16} />
                          )}
                        </button>
                      </Tooltip>
                    )}
                  </td>
                </tr>
              );
            })}
            {members.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-6 text-center text-muted">
                  Nenhuma conta na equipe
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {error ? <p className="mt-3 text-sm text-red-800">{error}</p> : null}
      {pending ? (
        <div className="animate-fade fixed inset-0 z-30 flex items-center justify-center bg-ink/30 px-4">
          <div className="animate-pop w-full max-w-md rounded-xl border border-line bg-panel p-5">
            <h2 className="font-medium">Confirmar alteração</h2>
            <p className="mt-2 text-sm text-muted">
              {pending.role === "church-admin"
                ? `Remover o administrador de ${pending.email || "esta conta"}?`
                : `Tornar ${pending.email || "esta conta"} administrador?`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPending(null)}
                className="rounded-md px-3 py-2 text-sm text-muted hover:bg-accent-soft"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingId === pending.id}
                onClick={() => {
                  const member = pending;
                  setPending(null);
                  void changeRole(member);
                }}
                className="rounded-md bg-accent px-3 py-2 text-sm text-white disabled:opacity-40"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <Toast message={toast} />
    </section>
  );
}

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Link from "next/link";
import {
  Check,
  Pencil,
  Plus,
  Trash2,
  Warehouse,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Toast, useToast } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import {
  createDistribution,
  listenBasketDistributions,
  listenBasketStock,
  listenStaffRole,
  messageForBasketError,
  softDeleteDistributions,
  updateDistribution,
  type DistributionInput,
} from "@/lib/baskets";
import type { BasketDistribution } from "@/lib/types";

type Draft = {
  takenByName: string;
  takenAt: string;
  quantity: string;
  recipientName: string;
  phone: string;
};

type FieldErrors = Partial<Record<keyof Draft, string>>;

type MenuState = {
  x: number;
  y: number;
  rowId: string;
} | null;

const EMPTY_DRAFT: Draft = {
  takenByName: "",
  takenAt: todayInput(),
  quantity: "1",
  recipientName: "",
  phone: "",
};

function todayInput() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function dateToInput(value: Date) {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

function formatDate(value: Date) {
  return value.toLocaleDateString("pt-BR");
}

function draftFromRow(row: BasketDistribution): Draft {
  return {
    takenByName: row.takenByName,
    takenAt: dateToInput(row.takenAt),
    quantity: String(row.quantity),
    recipientName: row.recipientName ?? "",
    phone: row.phone ?? "",
  };
}

function validateDraft(draft: Draft): {
  input: DistributionInput | null;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const takenByName = draft.takenByName.trim();
  const quantity = Number(draft.quantity);
  const phone = draft.phone.trim();

  if (!takenByName) {
    errors.takenByName = "Informe o nome.";
  }

  if (!draft.takenAt) {
    errors.takenAt = "Informe a data.";
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = "Quantidade inválida.";
  }

  if (phone && (phone.length < 8 || phone.length > 20)) {
    errors.phone = "Telefone inválido.";
  }

  if (Object.keys(errors).length > 0) {
    return { input: null, errors };
  }

  const [year, month, day] = draft.takenAt.split("-").map(Number);

  return {
    input: {
      takenByName,
      takenAt: new Date(year, month - 1, day, 12),
      quantity,
      recipientName: draft.recipientName,
      phone: draft.phone,
    },
    errors,
  };
}

export function BasketsSheet() {
  const { configured, user } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [available, setAvailable] = useState<number | null>(null);
  const [rows, setRows] = useState<BasketDistribution[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [rowError, setRowError] = useState("");
  const [menu, setMenu] = useState<MenuState>(null);
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const { message: toast, showToast } = useToast();

  const isAdmin = role === "church-admin";

  useEffect(() => {
    if (!configured || !user) {
      return;
    }

    const unsubRole = listenStaffRole(user.uid, setRole, () =>
      setRowError("Não foi possível carregar a lista."),
    );
    const unsubStock = listenBasketStock(
      (stock) => setAvailable(stock ? stock.available : null),
      () => setRowError("Não foi possível carregar a lista."),
    );
    const unsubRows = listenBasketDistributions(setRows, () =>
      setRowError("Não foi possível carregar a lista."),
    );

    return () => {
      unsubRole();
      unsubStock();
      unsubRows();
    };
  }, [configured, user]);

  useEffect(() => {
    if (editingId) {
      firstFieldRef.current?.focus();
    }
  }, [editingId]);

  useEffect(() => {
    function closeMenu() {
      setMenu(null);
    }

    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  const selectedRows = useMemo(
    () => rows.filter((row) => selected.includes(row.id)),
    [rows, selected],
  );

  function startCreate() {
    setEditingId("new");
    setDraft({ ...EMPTY_DRAFT, takenAt: todayInput() });
    setFieldErrors({});
    setRowError("");
  }

  function startEdit(row: BasketDistribution) {
    setEditingId(row.id);
    setDraft(draftFromRow(row));
    setFieldErrors({});
    setRowError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFieldErrors({});
    setRowError("");
  }

  async function saveDraft() {
    if (!user || !isAdmin) {
      return;
    }

    const { input, errors } = validateDraft(draft);

    if (!input) {
      setFieldErrors(errors);
      setRowError(Object.values(errors)[0] ?? "Revise os campos.");
      return;
    }

    setSaving(true);
    setFieldErrors({});
    setRowError("");

    try {
      if (editingId === "new") {
        await createDistribution(user.uid, input);
        showToast("Entrega registrada.");
      } else if (editingId) {
        await updateDistribution(editingId, input);
        showToast("Entrega atualizada.");
      }

      cancelEdit();
    } catch (caught) {
      const message = messageForBasketError(caught);
      setRowError(message);
      if (message.includes("suficientes") || message.includes("estoque")) {
        setFieldErrors({ quantity: message });
      }
    } finally {
      setSaving(false);
    }
  }

  function onDraftKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveDraft();
    }

    if (event.key === "Escape") {
      cancelEdit();
    }
  }

  function toggleSelected(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function toggleAll() {
    setSelected((current) =>
      current.length === rows.length ? [] : rows.map((row) => row.id),
    );
  }

  function openMenu(event: MouseEvent, rowId: string) {
    if (!isAdmin) {
      return;
    }

    event.preventDefault();
    setMenu({ x: event.clientX, y: event.clientY, rowId });
  }

  async function confirmDelete() {
    if (!confirmIds?.length) {
      return;
    }

    setSaving(true);
    setRowError("");

    try {
      await softDeleteDistributions(confirmIds);
      setSelected((current) => current.filter((id) => !confirmIds.includes(id)));
      setConfirmIds(null);
      showToast(
        confirmIds.length === 1
          ? "Entrega excluída."
          : `${confirmIds.length} entregas excluídas.`,
      );
    } catch (caught) {
      setRowError(messageForBasketError(caught));
    } finally {
      setSaving(false);
    }
  }

  if (!configured) {
    return (
      <p className="text-sm text-muted">
        Entre com uma conta da igreja para ver as entregas.
      </p>
    );
  }

  return (
    <section className="animate-sheet">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <Tooltip label="Nova entrega">
              <button
                type="button"
                onClick={startCreate}
                aria-label="Nova entrega"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white transition hover:scale-105"
              >
                <Plus size={18} />
              </button>
            </Tooltip>
          ) : null}
          {isAdmin && selected.length > 1 ? (
            <Tooltip label="Excluir selecionados">
              <button
                type="button"
                onClick={() => setConfirmIds(selected)}
                aria-label="Excluir selecionados"
                className="animate-pop inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 text-sm text-red-800 transition hover:scale-105"
              >
                <Trash2 size={16} />
                {selected.length}
              </button>
            </Tooltip>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted">
            Disponíveis{" "}
            <span className="font-medium text-accent">{available ?? "—"}</span>
          </p>
          <Tooltip label="Abrir estoque">
            <Link
              href="/cestas/estoque"
              aria-label="Abrir estoque"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-panel text-accent transition hover:scale-105"
            >
              <Warehouse size={18} />
            </Link>
          </Tooltip>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-panel">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-accent-soft text-left text-accent">
            <tr>
              {isAdmin ? (
                <th className="w-10 border-b border-line px-3 py-2">
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selected.length === rows.length}
                    onChange={toggleAll}
                    aria-label="Selecionar todas as entregas"
                  />
                </th>
              ) : null}
              <th className="border-b border-line px-3 py-2 font-medium">Quem pegou</th>
              <th className="border-b border-line px-3 py-2 font-medium">Data</th>
              <th className="border-b border-line px-3 py-2 font-medium">Quantidade</th>
              <th className="border-b border-line px-3 py-2 font-medium">Para quem</th>
              <th className="border-b border-line px-3 py-2 font-medium">Telefone</th>
              {isAdmin ? (
                <th className="border-b border-line px-3 py-2 font-medium">Ações</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const editing = editingId === row.id;

              return (
                <tr
                  key={row.id}
                  onContextMenu={(event) => openMenu(event, row.id)}
                  className="animate-fade border-b border-line last:border-b-0 hover:bg-accent-soft/40"
                >
                  {isAdmin ? (
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={selected.includes(row.id)}
                        onChange={() => toggleSelected(row.id)}
                        aria-label={`Selecionar entrega de ${row.takenByName}`}
                      />
                    </td>
                  ) : null}
                  {editing ? (
                    <DraftCells
                      draft={draft}
                      errors={fieldErrors}
                      setDraft={setDraft}
                      firstFieldRef={firstFieldRef}
                      onKeyDown={onDraftKey}
                    />
                  ) : (
                    <>
                      <td className="px-3 py-2">{row.takenByName}</td>
                      <td className="px-3 py-2">{formatDate(row.takenAt)}</td>
                      <td className="px-3 py-2">{row.quantity}</td>
                      <td className="px-3 py-2">{row.recipientName || "—"}</td>
                      <td className="px-3 py-2">{row.phone || "—"}</td>
                    </>
                  )}
                  {isAdmin ? (
                    <td className="px-3 py-2">
                      {editing ? (
                        <RowActions
                          saving={saving}
                          error={rowError}
                          onSave={() => void saveDraft()}
                          onCancel={cancelEdit}
                        />
                      ) : (
                        <div className="flex gap-1">
                          <IconButton label="Editar" onClick={() => startEdit(row)}>
                            <Pencil size={15} />
                          </IconButton>
                          <IconButton
                            label="Excluir"
                            tone="danger"
                            onClick={() => setConfirmIds([row.id])}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </div>
                      )}
                    </td>
                  ) : null}
                </tr>
              );
            })}

            {isAdmin && editingId === "new" ? (
              <tr className="animate-pop border-b border-line bg-accent-soft/30">
                <td className="px-3 py-2" />
                <DraftCells
                  draft={draft}
                  errors={fieldErrors}
                  setDraft={setDraft}
                  firstFieldRef={firstFieldRef}
                  onKeyDown={onDraftKey}
                />
                <td className="px-3 py-2">
                  <RowActions
                    saving={saving}
                    error={rowError}
                    onSave={() => void saveDraft()}
                    onCancel={cancelEdit}
                  />
                </td>
              </tr>
            ) : null}

            {isAdmin && editingId !== "new" ? (
              <tr>
                <td
                  colSpan={7}
                  className="cursor-text px-3 py-3 text-muted"
                  onClick={startCreate}
                >
                  Clique aqui para adicionar uma entrega
                </td>
              </tr>
            ) : null}

            {rows.length === 0 && editingId !== "new" ? (
              <tr>
                <td
                  colSpan={isAdmin ? 7 : 5}
                  className="px-3 py-6 text-center text-muted"
                >
                  Nenhuma entrega registrada
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {menu ? (
        <div
          className="animate-pop fixed z-20 min-w-40 rounded-md border border-line bg-panel py-1 shadow-lg"
          style={{ left: menu.x, top: menu.y }}
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent-soft"
            onClick={() => {
              const row = rows.find((item) => item.id === menu.rowId);
              if (row) {
                startEdit(row);
              }
              setMenu(null);
            }}
          >
            <Pencil size={14} />
            Editar
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-800 hover:bg-red-50"
            onClick={() => {
              setConfirmIds([menu.rowId]);
              setMenu(null);
            }}
          >
            <Trash2 size={14} />
            Excluir
          </button>
        </div>
      ) : null}

      {confirmIds ? (
        <div className="animate-fade fixed inset-0 z-30 flex items-center justify-center bg-ink/30 px-4">
          <div className="animate-pop w-full max-w-md rounded-xl border border-line bg-panel p-5">
            <h2 className="font-medium">Confirmar exclusão</h2>
            <p className="mt-2 text-sm text-muted">
              {confirmIds.length === 1
                ? "Excluir esta entrega? As cestas voltam para o estoque."
                : `Excluir ${confirmIds.length} entregas? As cestas voltam para o estoque.`}
            </p>
            {selectedRows.length > 1 && confirmIds.length > 1 ? (
              <ul className="mt-3 max-h-32 overflow-auto text-sm">
                {selectedRows.map((row) => (
                  <li key={row.id}>
                    {row.takenByName} · {row.quantity}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmIds(null)}
                className="rounded-md border border-line px-3 py-2 text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={saving}
                className="rounded-md bg-red-800 px-3 py-2 text-sm text-white"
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

function IconButton({
  label,
  onClick,
  tone = "default",
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
  children: ReactNode;
}) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition hover:scale-105 ${
          tone === "danger"
            ? "text-red-800 hover:bg-red-50"
            : "text-accent hover:bg-accent-soft"
        }`}
      >
        {children}
      </button>
    </Tooltip>
  );
}

function RowActions({
  saving,
  error,
  onSave,
  onCancel,
}: {
  saving: boolean;
  error: string;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div>
      <div className="flex gap-1">
        <IconButton label="Salvar" onClick={onSave}>
          <Check size={15} />
        </IconButton>
        <IconButton label="Cancelar" onClick={onCancel}>
          <X size={15} />
        </IconButton>
      </div>
      {error ? <p className="mt-1 text-xs text-red-800">{error}</p> : null}
      {saving ? <p className="mt-1 text-xs text-muted">Salvando...</p> : null}
    </div>
  );
}

function DraftCells({
  draft,
  errors,
  setDraft,
  firstFieldRef,
  onKeyDown,
}: {
  draft: Draft;
  errors: FieldErrors;
  setDraft: (draft: Draft) => void;
  firstFieldRef: RefObject<HTMLInputElement | null>;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <>
      <td className="px-2 py-1">
        <input
          ref={firstFieldRef}
          value={draft.takenByName}
          onChange={(event) =>
            setDraft({ ...draft, takenByName: event.target.value })
          }
          onKeyDown={onKeyDown}
          className={inputClass(Boolean(errors.takenByName))}
        />
      </td>
      <td className="px-2 py-1">
        <input
          type="date"
          value={draft.takenAt}
          onChange={(event) => setDraft({ ...draft, takenAt: event.target.value })}
          onKeyDown={onKeyDown}
          className={inputClass(Boolean(errors.takenAt))}
        />
      </td>
      <td className="px-2 py-1">
        <input
          type="number"
          min={1}
          value={draft.quantity}
          onChange={(event) =>
            setDraft({ ...draft, quantity: event.target.value })
          }
          onKeyDown={onKeyDown}
          className={`${inputClass(Boolean(errors.quantity))} w-20`}
        />
      </td>
      <td className="px-2 py-1">
        <input
          value={draft.recipientName}
          onChange={(event) =>
            setDraft({ ...draft, recipientName: event.target.value })
          }
          onKeyDown={onKeyDown}
          className={inputClass(Boolean(errors.recipientName))}
        />
      </td>
      <td className="px-2 py-1">
        <input
          value={draft.phone}
          onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
          onKeyDown={onKeyDown}
          className={inputClass(Boolean(errors.phone))}
        />
      </td>
    </>
  );
}

function inputClass(invalid: boolean) {
  return `w-full rounded border px-2 py-1 outline-none ${
    invalid ? "border-red-700 bg-red-50" : "border-line"
  }`;
}

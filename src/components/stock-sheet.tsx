"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import Link from "next/link";
import { ArrowLeft, Check, Plus, X } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Toast, useToast } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import {
  addBasketBatch,
  createInitialStock,
  listenBasketBatches,
  listenBasketStock,
  listenStaffRole,
  messageForBasketError,
} from "@/lib/baskets";
import type { BasketBatch, BasketBatchDirection } from "@/lib/types";

type BatchDraft = {
  quantity: string;
  note: string;
  direction: BasketBatchDirection | "";
};

export function StockSheet() {
  const { configured, user } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [available, setAvailable] = useState<number | null>(null);
  const [stockReady, setStockReady] = useState(false);
  const [batches, setBatches] = useState<BasketBatch[]>([]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<BatchDraft>({
    quantity: "",
    note: "",
    direction: "",
  });
  const [rowError, setRowError] = useState("");
  const [invalidQuantity, setInvalidQuantity] = useState(false);
  const [invalidDirection, setInvalidDirection] = useState(false);
  const [saving, setSaving] = useState(false);
  const quantityRef = useRef<HTMLInputElement>(null);
  const { message: toast, showToast } = useToast();

  const isAdmin = role === "church-admin";

  useEffect(() => {
    if (!configured || !user) {
      return;
    }

    const unsubRole = listenStaffRole(user.uid, setRole, () =>
      setRowError("Não foi possível carregar o estoque."),
    );
    const unsubStock = listenBasketStock(
      (stock) => {
        setAvailable(stock ? stock.available : null);
        setStockReady(true);
      },
      () => setRowError("Não foi possível carregar o estoque."),
    );
    const unsubBatches = listenBasketBatches(setBatches, () =>
      setRowError("Não foi possível carregar o estoque."),
    );

    return () => {
      unsubRole();
      unsubStock();
      unsubBatches();
    };
  }, [configured, user]);

  useEffect(() => {
    if (adding) {
      quantityRef.current?.focus();
    }
  }, [adding]);

  function startAdd() {
    setAdding(true);
    setDraft({ quantity: "", note: "", direction: "" });
    setRowError("");
    setInvalidQuantity(false);
    setInvalidDirection(false);
  }

  function cancelEdit() {
    setAdding(false);
    setDraft({ quantity: "", note: "", direction: "" });
    setRowError("");
    setInvalidQuantity(false);
    setInvalidDirection(false);
  }

  async function saveAdd() {
    if (!user || !isAdmin) {
      return;
    }

    const quantity = Number(draft.quantity);

    if (available === null) {
      if (!Number.isInteger(quantity) || quantity < 0) {
        setInvalidQuantity(true);
        setRowError("Informe um estoque inicial válido.");
        return;
      }

      setSaving(true);
      try {
        await createInitialStock(quantity);
        cancelEdit();
        showToast("Estoque inicial salvo.");
      } catch (caught) {
        setRowError(messageForBasketError(caught));
      } finally {
        setSaving(false);
      }
      return;
    }

    if (draft.direction !== "in" && draft.direction !== "out") {
      setInvalidDirection(true);
      setRowError("Escolha se o lote é de entrada ou saída.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setInvalidQuantity(true);
      setRowError("Informe a quantidade do lote.");
      return;
    }

    setSaving(true);
    try {
      await addBasketBatch(user.uid, quantity, draft.direction, draft.note);
      cancelEdit();
      showToast(
        draft.direction === "in"
          ? "Entrada de lote registrada."
          : "Saída de lote registrada.",
      );
    } catch (caught) {
      const message = messageForBasketError(caught);
      setInvalidQuantity(message.includes("suficientes"));
      setRowError(message);
    } finally {
      setSaving(false);
    }
  }

  function onKey(event: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveAdd();
    }

    if (event.key === "Escape") {
      cancelEdit();
    }
  }

  if (!configured) {
    return (
      <p className="text-sm text-muted">
        Entre com uma conta da igreja para ver o estoque.
      </p>
    );
  }

  return (
    <section className="animate-sheet">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tooltip label="Voltar para entregas">
            <Link
              href="/cestas"
              aria-label="Voltar para entregas"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-panel text-accent transition hover:scale-105"
            >
              <ArrowLeft size={18} />
            </Link>
          </Tooltip>
          {isAdmin ? (
            <Tooltip label="Novo lote">
              <button
                type="button"
                onClick={startAdd}
                aria-label="Novo lote"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-accent text-white transition hover:scale-105"
              >
                <Plus size={18} />
              </button>
            </Tooltip>
          ) : null}
        </div>
        <p className="text-sm text-muted">
          Disponíveis{" "}
          <span className="font-medium text-accent">
            {stockReady ? (available ?? "—") : "…"}
          </span>
        </p>
      </div>

      <div className="overflow-x-hidden rounded-xl border border-line bg-panel">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead className="bg-accent-soft text-left text-accent">
            <tr>
              <th className="w-28 border-b border-line px-3 py-2 font-medium">Data</th>
              <th className="w-36 border-b border-line px-3 py-2 font-medium">Tipo</th>
              <th className="w-28 border-b border-line px-3 py-2 font-medium">Quantidade</th>
              <th className="border-b border-line px-3 py-2 font-medium">Observação</th>
              {isAdmin && adding ? (
                <th className="w-24 border-b border-line px-3 py-2 font-medium">Ações</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {batches.map((batch) => (
              <tr
                key={batch.id}
                className="animate-fade border-b border-line last:border-b-0 hover:bg-accent-soft/40"
              >
                <td className="px-3 py-2">
                  {batch.createdAt.toLocaleDateString("pt-BR")}
                </td>
                <td className="px-3 py-2">
                  {batch.direction === "out" ? "Saída" : "Entrada"}
                </td>
                <td className="px-3 py-2">{batch.quantity}</td>
                <td className="truncate px-3 py-2">{batch.note || "—"}</td>
                {isAdmin && adding ? <td className="px-3 py-2" /> : null}
              </tr>
            ))}

            {isAdmin && adding ? (
              <tr className="animate-pop border-b border-line bg-accent-soft/30">
                <td className="px-3 py-2 text-muted">Novo lote</td>
                <td className="px-2 py-1">
                  {available === null ? (
                    <span className="text-muted">Inicial</span>
                  ) : (
                    <select
                      value={draft.direction}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          direction: event.target.value as BasketBatchDirection | "",
                        })
                      }
                      onKeyDown={onKey}
                      className={`${inputClass(invalidDirection)} min-w-0`}
                    >
                      <option value="">Tipo</option>
                      <option value="in">Entrada</option>
                      <option value="out">Saída</option>
                    </select>
                  )}
                </td>
                <td className="px-2 py-1">
                  <QuantityInput
                    inputRef={quantityRef}
                    value={draft.quantity}
                    invalid={invalidQuantity}
                    onChange={(quantity) => setDraft({ ...draft, quantity })}
                    onKeyDown={onKey}
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    value={draft.note}
                    onChange={(event) =>
                      setDraft({ ...draft, note: event.target.value })
                    }
                    onKeyDown={onKey}
                    className={`${inputClass(false)} min-w-0`}
                    placeholder={available === null ? "Estoque inicial" : "Opcional"}
                  />
                </td>
                <td className="px-2 py-1">
                  <RowActions
                    saving={saving}
                    error={rowError}
                    onSave={() => void saveAdd()}
                    onCancel={cancelEdit}
                  />
                </td>
              </tr>
            ) : null}

            {isAdmin && !adding ? (
              <tr>
                <td
                  colSpan={4}
                  className="cursor-text px-3 py-3 text-muted"
                  onClick={startAdd}
                >
                  Clique aqui para lançar um lote
                </td>
              </tr>
            ) : null}

            {batches.length === 0 && !adding ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-muted">
                  Nenhum lote registrado
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <Toast message={toast} />
    </section>
  );
}

function QuantityInput({
  inputRef,
  value,
  invalid,
  onChange,
  onKeyDown,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="number"
      min={0}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      className={`${inputClass(invalid)} min-w-0`}
    />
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
        <Tooltip label="Salvar">
          <button
            type="button"
            aria-label="Salvar"
            onClick={onSave}
            disabled={saving}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-accent transition hover:bg-accent-soft"
          >
            <Check size={15} />
          </button>
        </Tooltip>
        <Tooltip label="Cancelar">
          <button
            type="button"
            aria-label="Cancelar"
            onClick={onCancel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition hover:bg-accent-soft"
          >
            <X size={15} />
          </button>
        </Tooltip>
      </div>
      {error ? <p className="mt-1 max-w-24 text-xs leading-4 text-red-800">{error}</p> : null}
    </div>
  );
}

function inputClass(invalid: boolean) {
  return `w-full rounded border px-2 py-1 outline-none ${
    invalid ? "border-red-700 bg-red-50" : "border-line"
  }`;
}

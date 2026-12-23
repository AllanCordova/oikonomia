import { ModulePage } from "@/components/module-page";

export default function LoansPage() {
  return (
    <ModulePage
      title="Empréstimos"
      description="Controle de saída e devolução de livros."
      nextSteps={[
        "Registrar empréstimo escolhendo pessoa e livro.",
        "Marcar devolução e atualizar a disponibilidade.",
        "Listar empréstimos em aberto e atrasados.",
      ]}
    />
  );
}

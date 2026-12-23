import { ModulePage } from "@/components/module-page";

export default function PeoplePage() {
  return (
    <ModulePage
      title="Pessoas"
      description="Cadastro mínimo para empréstimos, cestas e aniversários."
      nextSteps={[
        "Criar formulário com nome, telefone e dia/mês de nascimento.",
        "Listar pessoas ativas e permitir busca por nome.",
        "Guardar consentimento e evitar campos desnecessários.",
      ]}
    />
  );
}

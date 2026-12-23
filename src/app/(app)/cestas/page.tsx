import { ModulePage } from "@/components/module-page";

export default function BasketsPage() {
  return (
    <ModulePage
      title="Cestas básicas"
      description="Estoque e saídas para as famílias atendidas."
      nextSteps={[
        "Cadastrar itens e quantidade em estoque.",
        "Registrar a saida de uma cesta para uma familia.",
        "Baixar o estoque no mesmo momento da saida.",
      ]}
    />
  );
}

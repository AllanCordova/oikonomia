import { ModulePage } from "@/components/module-page";

export default function BirthdaysPage() {
  return (
    <ModulePage
      title="Aniversários"
      description="Lista mensal para a secretaria e os avisos da igreja."
      nextSteps={[
        "Ler dia e mês a partir do cadastro de pessoas.",
        "Filtrar aniversariantes do mês atual.",
        "Mostrar só nome e dia, sem telefone ou ano de nascimento.",
      ]}
    />
  );
}

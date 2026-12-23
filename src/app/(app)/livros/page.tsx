import { ModulePage } from "@/components/module-page";

export default function BooksPage() {
  return (
    <ModulePage
      title="Livros"
      description="Acervo da biblioteca da igreja."
      nextSteps={[
        "Cadastrar título, autor e quantidade de exemplares.",
        "Mostrar quantos livros estão disponíveis.",
        "Impedir empréstimo quando não houver exemplar livre.",
      ]}
    />
  );
}

# Modelo de dados

Os documentos ficam no Cloud Firestore. Os nomes das coleções estão em `src/lib/collections.ts`. Os tipos TypeScript estão em `src/lib/types.ts`.

## people

Pessoa da igreja ou família atendida.

| Campo | Tipo | Nota |
| --- | --- | --- |
| name | string | Nome usado nas listas |
| phone | string | Opcional |
| birthDay | number | 1 a 31, sem o ano |
| birthMonth | number | 1 a 12 |
| notes | string | Opcional |
| active | boolean | Cadastro em uso |
| createdAt | string | ISO 8601 |
| updatedAt | string | ISO 8601 |

Aniversários saem desta coleção. A tela não deve publicar telefone nem ano de nascimento.

## books

| Campo | Tipo | Nota |
| --- | --- | --- |
| title | string | Título |
| author | string | Opcional |
| copies | number | Total de exemplares |
| available | number | Exemplares livres |
| createdAt | string | ISO 8601 |
| updatedAt | string | ISO 8601 |

## loans

| Campo | Tipo | Nota |
| --- | --- | --- |
| bookId | string | Livro emprestado |
| personId | string | Quem levou |
| loanedAt | string | ISO 8601 |
| dueAt | string | Opcional |
| returnedAt | string | Preenchido na devolução |
| status | `open` ou `returned` | Situação |

Um empréstimo aberto reduz `available`. A devolução devolve o exemplar.

## basketItems

Estoque da ação social.

| Campo | Tipo | Nota |
| --- | --- | --- |
| name | string | Item |
| quantity | number | Quantidade atual |
| unit | string | un, kg, pct |
| updatedAt | string | ISO 8601 |

## basketDistributions

Saída de cesta.

| Campo | Tipo | Nota |
| --- | --- | --- |
| personId | string | Família atendida |
| distributedAt | string | ISO 8601 |
| items | array | `{ basketItemId, quantity }` |
| notes | string | Opcional |

A saída e a baixa de estoque devem acontecer juntas, para dois computadores não gastarem o mesmo item.

## Regras de acesso atuais

Qualquer usuário autenticado pode ler e gravar essas coleções. Papéis separados (secretaria, biblioteca, ação social) entram numa etapa seguinte.

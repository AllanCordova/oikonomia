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

## staff

Papel da conta. O documento usa o mesmo ID do usuário no Authentication.

| Campo | Tipo | Nota |
| --- | --- | --- |
| role | `church-admin` ou `staff` | Permissão |
| email | string | Opcional, para a promoção |
| updatedAt | timestamp | Última alteração |

O primeiro `church-admin` é criado no Firebase, fora do app. Quem entra depois grava o próprio documento só como `staff`. Só um `church-admin` promove outra conta. Ninguém altera o próprio papel.

## basketStock

Documento único `current`.

| Campo | Tipo | Nota |
| --- | --- | --- |
| available | number | Cestas disponíveis, nunca negativo |
| updatedAt | timestamp | Última alteração |

## basketBatches

Lote adicionado ao estoque.

| Campo | Tipo | Nota |
| --- | --- | --- |
| quantity | number | Quantidade do movimento |
| direction | `in` ou `out` | Entrada ou saída. O registro não pode ser alterado depois |
| note | string | Opcional |
| createdAt | timestamp | Quando foi lançado |
| createdBy | string | UID de quem registrou |

## basketDistributions

Saída de cesta.

| Campo | Tipo | Nota |
| --- | --- | --- |
| takenByName | string | Nome de quem pegou |
| takenAt | timestamp | Data da retirada |
| quantity | number | Quantas cestas |
| recipientName | string | Opcional, para quem vai levar |
| phone | string | Opcional |
| deleted | boolean | Exclusão lógica |
| deletedAt | timestamp | Preenchido na exclusão |
| createdAt | timestamp | Criação |
| updatedAt | timestamp | Última alteração |
| createdBy | string | UID de quem registrou |

A saída, a edição e a exclusão lógica atualizam `basketStock/current` na mesma operação.

## Regras de acesso

- Qualquer conta autenticada lê a lista ativa, os lotes e o estoque.
- Só `church-admin` grava entregas, lotes, estoque e o papel de outra conta.
- Uma conta autenticada pode gravar o próprio documento em `staff` só com o papel `staff`.
- `people`, `books` e `loans` ainda esperam as regras de cada domínio.

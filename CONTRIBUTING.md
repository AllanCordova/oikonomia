# Como contribuir

Obrigado por ajudar no Oikonomia. Este guia vale para quem for alterar código, documentação ou regras do Firebase.

## Preparar o ambiente

1. Instale Node.js 20.9 ou mais recente.
2. Clone o repositório.
3. Rode `npm install`.
4. Copie `.env.example` para `.env.local`.
5. Rode `npm run dev`.

Para só trabalhar nas telas, as chaves do Firebase podem ficar vazias. Para testar login e Firestore, preencha `.env.local` com as chaves do projeto `oikonomia-igreja`.

## Fluxo sugerido

1. Abra uma issue descrevendo o problema ou a melhoria.
2. Crie um branch a partir de `main`.
3. Faça commits pequenos e objetivos.
4. Rode `npm run lint` e `npm run build`.
5. Abra um pull request explicando o que mudou e como testar.

## Convenções

- Textos da interface em português.
- Páginas e layouts como Server Components.
- Login, sessão e Firestore no navegador como Client Components (`"use client"`).
- Nomes das coleções em `src/lib/collections.ts`.
- Tipos em `src/lib/types.ts`.
- Não commitar `.env.local`, senhas ou arquivos de conta de serviço.

## Dados da igreja

O repositório pode ser público. Os dados das pessoas ficam no Firebase e não entram no Git. Qualquer tela nova que mostre nome, telefone ou aniversário precisa respeitar login e as regras do Firestore.

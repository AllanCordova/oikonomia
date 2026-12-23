# Oikonomia

Sistema web da igreja para compartilhar dados simples entre computadores: pessoas, empréstimo de livros, saída de cestas básicas e aniversários.

O app usa **Next.js** no frontend e **Firebase** (Authentication + Cloud Firestore) como base compartilhada. Não é necessário instalar PostgreSQL, MySQL ou outro servidor de banco.

## Stack atual

| Peça | Versão |
| --- | --- |
| Next.js | 16.5.3 |
| React | 19.3.1 |
| Firebase JS SDK | 13.5.1 |
| Tailwind CSS | 4.3.3 |
| TypeScript | 5.x |

## Como rodar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Sem as chaves do Firebase, o esqueleto abre em modo local para navegar pelas telas. Com as chaves, o app exige login.

## Configurar o Firebase

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com/).
2. Adicione um app Web e copie a configuração para `.env.local`.
3. Ative **Authentication > E-mail/senha**.
4. Crie o Cloud Firestore em modo produção.
5. Publique as regras deste repositório:

```bash
npx firebase login
npx firebase use --add
npx firebase deploy --only firestore:rules
```

O plano gratuito Spark é suficiente para o volume da igreja. Detalhes em [docs/firebase.md](docs/firebase.md).

## Documentação

- [Visão do produto](docs/visao.md)
- [Arquitetura](docs/arquitetura.md)
- [Modelo de dados](docs/modelo-de-dados.md)
- [Firebase](docs/firebase.md)
- [Como contribuir](CONTRIBUTING.md)

## Scripts

```bash
npm run dev      # desenvolvimento
npm run build    # build de produção
npm run start    # sobe o build
npm run lint     # ESLint
```

## Licença

MIT. Veja [LICENSE](LICENSE).

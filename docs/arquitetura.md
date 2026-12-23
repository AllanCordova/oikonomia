# Arquitetura

## Decisão

Usamos **Next.js com App Router**. Páginas e layouts são Server Components. Login, sessão e leitura do Firestore no navegador ficam em Client Components.

Usar somente Server Components não fecha o problema: o SDK web do Firebase Auth depende do navegador, e a sessão precisa reagir a login e logout. O modelo híbrido é o caminho natural do Next.js.

## Visão geral

```text
Navegador (vários PCs e celulares)
        |
        v
Next.js 16  ->  telas, rotas e layout
        |
        +--> Firebase Authentication  ->  login
        +--> Cloud Firestore          ->  dados compartilhados
```

Não há servidor de banco próprio. O Firebase guarda os dados e o Next.js entrega o app.

## Pastas

```text
src/app/                 rotas
src/app/(app)/           telas internas com menu
src/app/login/           entrada
src/components/          UI e sessão
src/lib/                 tipos, coleções e Firebase
docs/                    documentação
firestore.rules          regras de acesso
```

## Server Components e Client Components

| Camada | Tipo | Motivo |
| --- | --- | --- |
| `layout.tsx`, `page.tsx` | Server Component | HTML inicial, menos JavaScript |
| `AuthProvider`, `LoginForm`, `AppShell`, `AppHeader` | Client Component | estado, evento, SDK do Firebase |
| `ModulePage` | Server Component | texto estático do esqueleto |

Quando um módulo passar a listar dados em tempo real, a lista vira Client Component e a página continua Server Component.

O layout interno tem um header fixo com o nome do app e a saída. A sidebar mostra um ícone em cada rota e pode ser recolhida: nesse estado fica só o ícone, e o nome da rota aparece no hover.

## Rotas

| Rota | Função |
| --- | --- |
| `/login` | Entrada |
| `/` | Início |
| `/pessoas` | Cadastro |
| `/livros` | Acervo |
| `/emprestimos` | Empréstimos |
| `/cestas` | Cestas básicas |
| `/cestas/estoque` | Estoque de cestas |
| `/aniversarios` | Aniversários |
| `/admin` | Equipe e promoção de administrador |

## Hospedagem

O Next.js com Server Components precisa de um host que rode Node.js.

- **Vercel**: caminho mais simples para o plano gratuito do Next.js.
- **Firebase App Hosting**: integra com GitHub, mas exige o plano Blaze (cartão). O uso pequeno pode ficar dentro da cota sem custo.
- **Firebase Hosting clássico**: gratuito no Spark, porém serve site estático. Para usá-lo, o app teria de abrir mão do servidor do Next.js.

O backend continua no Firebase em qualquer um desses hosts.

## Segurança

- `.env.local` não entra no Git.
- As chaves `NEXT_PUBLIC_*` aparecem no navegador. Isso é esperado.
- Quem protege os dados são o login e o `firestore.rules`.
- Sem login, o Firestore recusa leitura e escrita.
- A lista de membros revela dado pessoal e, no contexto da igreja, convicção religiosa. Novas telas devem mostrar só o necessário.

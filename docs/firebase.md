# Firebase

## Por que Firebase

O app precisa que vários computadores vejam os mesmos dados. O Firestore é a fonte única. O Authentication identifica quem pode entrar. O plano Spark atende o volume da igreja e não pausa o projeto depois de uma semana parada.

## Projeto atual

| Item | Valor |
| --- | --- |
| Project ID | `oikonomia-igreja` |
| App Web | `oikonomia-web` |
| Auth | e-mail e senha |
| Firestore | Standard, `southamerica-east1` |
| Console | https://console.firebase.google.com/project/oikonomia-igreja/overview |

O arquivo `.firebaserc` aponta o CLI para esse projeto. As chaves do app Web ficam em `.env.local`, fora do Git.

## Serviços usados

- Authentication com e-mail e senha
- Cloud Firestore
- Regras em `firestore.rules`

Hosting clássico e App Hosting ficam para a publicação. O desenvolvimento local usa `npm run dev`.

## Configurar o ambiente local

1. Copie `.env.example` para `.env.local`.
2. Preencha as chaves com:

```bash
npx -y firebase-tools@latest apps:sdkconfig WEB <APP_ID> --project oikonomia-igreja
```

3. Reinicie `npm run dev`.

Não coloque chave de conta de serviço no frontend.

## Primeiro usuário

O login do app só funciona depois que existir uma conta:

1. Abra Authentication no console.
2. Adicione um usuário com e-mail e senha.
3. Entre em `/login`.

## Publicar Auth e regras

```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use oikonomia-igreja
npm run firebase:auth
npm run firebase:rules
```

Não deixe o Firestore em modo de teste. Esse modo abre leitura e escrita para qualquer pessoa.

## Cotas do plano Spark

Valores de referência em dezembro de 2026. Confirme no console antes de decidir a hospedagem.

| Recurso | Cota gratuita |
| --- | --- |
| Firestore armazenado | 1 GiB |
| Leituras | 50 mil por dia |
| Gravações | 20 mil por dia |
| Authentication | e-mail/senha no Spark |
| App Hosting | exige Blaze |

Uma igreja com cadastros textuais fica bem abaixo dessas cotas.

## Backup

O plano Spark não substitui cópia de segurança. Exporte periodicamente as coleções ou mantenha um projeto de desenvolvimento separado do projeto da igreja.

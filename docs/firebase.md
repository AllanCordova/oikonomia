# Firebase

## Por que Firebase

O app precisa que vários computadores vejam os mesmos dados. O Firestore é a fonte única. O Authentication identifica quem pode entrar. O plano Spark atende o volume da igreja e não pausa o projeto depois de uma semana parada.

## Serviços usados

- Authentication com e-mail e senha
- Cloud Firestore
- Regras em `firestore.rules`

Hosting clássico e App Hosting ficam para a publicação. O desenvolvimento local usa `npm run dev`.

## Criar o projeto

1. Abra o [console do Firebase](https://console.firebase.google.com/).
2. Crie um projeto, por exemplo `oikonomia-igreja`.
3. Adicione um app Web.
4. Copie `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` e `appId` para `.env.local`.
5. Em Authentication, ative E-mail/senha.
6. Crie um usuário para cada pessoa que vai operar o sistema.
7. Crie o Firestore. Prefira uma região próxima, como `southamerica-east1` quando estiver disponível no console.

## Variáveis

Veja `.env.example`. Todas começam com `NEXT_PUBLIC_` porque o SDK web roda no navegador.

Não coloque chave de conta de serviço no frontend.

## Publicar as regras

```bash
cp .firebaserc.example .firebaserc
# edite o ID do projeto
npx firebase login
npx firebase deploy --only firestore:rules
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

# N24 API - Sistema de Pedidos

API RESTful para um sistema de gerenciamento de loja e pedidos, construída com Node.js, Express e Prisma. Projetada para ser robusta, escalável e fácil de manter.

## Features

- **Autenticação de Admin:** Sistema de login seguro com JWT via cookies.
- **Gerenciamento de Produtos:** CRUD completo para produtos, incluindo upload de imagens.
- **Gerenciamento de Categorias:** Organize produtos em categorias.
- **Gerenciamento de Pedidos:** Fluxo completo de criação e atualização de status de pedidos.
- **Controle de Estoque:** Movimentações de estoque atreladas à criação e cancelamento de pedidos.
- **Dashboard:** Endpoints com dados sumarizados de vendas e performance da loja.
- **Notificações Push:** Envio de notificações via Web Push para administradores sobre novos pedidos, estoque baixo, etc.
- **Validação de Dados:** Validação de entrada rigorosa com Zod para garantir a integridade dos dados.
- **Documentação de API:** Documentação automática com Swagger (OpenAPI).

## Tech Stack

- **Backend:** Node.js, Express.js
- **ORM:** Prisma
- **Banco de Dados:** PostgreSQL
- **Validação:** Zod
- **Autenticação:** JWT (JSON Web Tokens)
- **Upload de Arquivos:** Multer, com suporte para provedores de armazenamento em nuvem (ex: AWS S3, Cloudflare R2).
- **Notificações:** Web Push
- **Containerização:** Docker

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [NPM](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) (recomendado, para rodar o banco de dados PostgreSQL)

## Instalação e Execução

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
    cd SEU_REPOSITORIO
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as Variáveis de Ambiente:**
    - Copie o arquivo `.env.example` para um novo arquivo chamado `.env`.
    - Preencha as variáveis no arquivo `.env` com suas configurações (conexão do banco de dados, segredos, etc.).
    ```bash
    cp .env.example .env
    ```

4.  **Inicie o Banco de Dados (usando Docker):**
    ```bash
    docker-compose up -d
    ```
    *Se não estiver usando Docker, garanta que você tenha uma instância do PostgreSQL rodando e que a `DATABASE_URL` no seu `.env` aponte para ela.*

5.  **Execute as Migrations do Banco de Dados:**
    ```bash
    npx prisma migrate deploy
    ```

6.  **(Opcional) Popule o banco de dados com dados de exemplo:**
    ```bash
    npm run db:seed
    ```

## Rodando a Aplicação

- **Modo de Desenvolvimento (com hot-reload):**
  ```bash
  npm run dev
  ```

- **Modo de Produção:**
  ```bash
  npm start
  ```

A aplicação estará disponível em `http://localhost:3000` (ou na porta que você definiu no `.env`).

## Rodando os Testes

Para executar a suíte de testes, use o comando:
```bash
npm test
```

## Documentação da API

Com o servidor rodando, a documentação completa da API, gerada pelo Swagger, está disponível em:
[http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## Formatação do Código

Para formatar todo o código automaticamente com o Prettier, use o comando:
```bash
npm run format
```

# Supabase Integration for RPM PDV

Este projeto está integrado com o Supabase para persistência de dados.

## Migrations

As migrations estão localizadas no diretório `supabase/migrations/`.
Para configurar o banco de dados da forma mais simples, execute o arquivo unificado no Editor SQL do seu painel Supabase.

### Passo a Passo:
1. Acesse o [Painel do Supabase](https://app.supabase.com/).
2. Selecione seu projeto.
3. Vá para **SQL Editor**.
4. Crie uma nova query (**New Query**).
5. Copie todo o conteúdo do arquivo `supabase/migrations/combined_migration.sql`.
6. Cole no editor e clique em **Run**.

## Configuração de Ambiente

Certifique-se de configurar as seguintes variáveis no seu arquivo `.env` (ou no painel de segredos do AI Studio):

```env
NEXT_PUBLIC_SUPABASE_URL=seu_projeto_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua_chave_publica
```

## Tabelas Criadas:
- `categories`: Categorias de produtos.
- `products`: Catálogo de produtos com estoque e preços.
- `users`: Usuários do sistema com roles.
- `customers`: Registro de clientes e saldos devedores.
- `transactions`: Registro unificado de vendas e pagamentos de dívidas.

## Segurança (RLS)
As tabelas possuem Row Level Security ativado. Por padrão, usuários autenticados têm acesso total, e o público pode ler a lista de produtos.

# Collection Organizer

Projeto pessoal para organizar minha coleção de discos de vinil. Permite cadastrar álbuns, montar uma lista de desejos e buscar informações via Discogs — tudo com conta própria para cada usuário.

## Funcionalidades

### Coleção
- Visualização dos discos em grade (2 colunas no mobile, mais em desktop)
- Filtro por gênero e ordenação (mais recente, título, artista, ano)
- Tags de gênero exibidas em cada card
- Remoção com modal de confirmação e toast de feedback

### Lista de Desejos
- Lista separada da coleção principal
- Botão para mover um disco da wishlist direto para a coleção

### Adicionar Discos
- Busca por nome do álbum via Discogs API
- Busca por código de barras (EAN):
  - Escaneamento via câmera (BarcodeDetector API — mobile nativo)
  - Entrada manual do código como fallback
- Gêneros e estilos preenchidos automaticamente pelo Discogs
- Paginação nos resultados de busca

### Autenticação
- Login com e-mail e senha
- Login com Google OAuth
- Cada usuário vê apenas sua própria coleção
- Foto de perfil e primeiro nome exibidos no header (quando logado via Google)

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Banco de dados | PostgreSQL |
| Autenticação | Supabase (email/senha + Google OAuth) |
| API de álbuns | Discogs |
| Deploy frontend | GitHub Pages |
| Deploy backend | Railway |

## Desenvolvimento local

### Pré-requisitos
- Node.js 20+
- Conta no Supabase
- Token da Discogs API

### Backend

```bash
cd server
cp .env.example .env  # preencha as variáveis
npm install
npm run dev
```

Variáveis necessárias em `server/.env`:

```
DISCOGS_TOKEN=
DATABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
```

### Frontend

```bash
cd client
npm install
npm run dev
```

Variáveis necessárias em `client/.env`:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Deploy

**Frontend (GitHub Pages):**
```bash
cd client
npm run build && npm run deploy
```

**Backend (Railway):**
```bash
cd server
railway up
```

### Lista de discos
<img width="482" height="947" alt="image" src="https://github.com/user-attachments/assets/3ae16c94-cacf-4c08-b160-67c7c940deed" />

### Filtro por estilo
<img width="467" height="814" alt="image" src="https://github.com/user-attachments/assets/a804fc6e-9d1f-4296-9aa6-90c1b5b677b5" />

### Lista de Desejos
<img width="491" height="673" alt="image" src="https://github.com/user-attachments/assets/13fad506-3779-4079-bd94-b0b5b829828c" />




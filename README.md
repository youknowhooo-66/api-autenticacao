# API de Autenticação

Uma API completa para gerenciar fluxos de cadastro e login de usuários.

## 📋 Descrição

Esta API implementa um modelo robusto de autenticação com suporte a:
- Cadastro de novos usuários
- Login com validação de credenciais
- Gerenciamento de sessões
- Autenticação segura com tokens JWT (ou sessões)

---

## 🔄 Fluxo de Autenticação

### 1. **Cadastro (Signup)**

```
┌─────────────────┐
│  Usuário acessa │
│ página de signup│
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│ Preenche formulário:        │
│ - Nome                      │
│ - Email                     │
│ - Senha (com validação)     │
└────────┬────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ Valida dados no frontend:        │
│ - Formato do email              │
│ - Força da senha (min 8 chars)  │
│ - Campos obrigatórios           │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ POST /api/auth/signup               │
│ Envia para servidor                 │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Servidor valida:                    │
│ - Email ainda não registrado?       │
│ - Dados válidos?                    │
└────────┬─────────────────────────────┘
         │
         ▼
    ┌────┴────┐
    │          │
 ❌ │          │ ✅
    │          │
    ▼          ▼
┌──────┐  ┌──────────────────────────┐
│Erro  │  │ Hash a senha             │
└──────┘  │ Cria usuário no BD       │
          │ Retorna token JWT        │
          └────────┬─────────────────┘
                   │
                   ▼
          ┌──────────────────────┐
          │ Usuário criado com   │
          │ sucesso ✅           │
          │ Redireciona ao login │
          └──────────────────────┘
```

**Endpoint:**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "SenhaForte123!"
}
```

**Response (201 - Success):**
```json
{
  "success": true,
  "message": "Usuário cadastrado com sucesso",
  "data": {
    "id": "uuid-123",
    "name": "João Silva",
    "email": "joao@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 2. **Login**

```
┌─────────────────┐
│  Usuário acessa │
│ página de login │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│ Preenche formulário:        │
│ - Email                     │
│ - Senha                     │
└────────┬────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ POST /api/auth/login         │
│ Envia credenciais            │
└────────┬───────────────────┬─┘
         │                   │
         ▼                   ▼
    ┌──────────┐        ┌──────────────┐
    │ ❌ Erro  │        │ ✅ Validação │
    │ 401      │        │ OK           │
    └──────────┘        └───────┬──────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │ Compara senha    │
                        │ hash (bcrypt)    │
                        └────────┬─────────┘
                                 │
                        ┌────────┴────────┐
                        │                 │
                     ❌ │                 │ ✅
                        │                 │
                        ▼                 ▼
                    ┌──────┐     ┌──────────────────┐
                    │Erro  │     │ Cria token JWT   │
                    │401   │     │ Retorna ao       │
                    └──────┘     │ frontend         │
                                 └────────┬─────────┘
                                          │
                                          ▼
                                 ┌──────────────────┐
                                 │ Armazena token   │
                                 │ no localStorage/ │
                                 │ cookie           │
                                 └────────┬─────────┘
                                          │
                                          ▼
                                 ┌──────────────────┐
                                 │ Redireciona para │
                                 │ dashboard ✅     │
                                 └──────────────────┘
```

**Endpoint:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@example.com",
  "password": "SenhaForte123!"
}
```

**Response (200 - Success):**
```json
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "id": "uuid-123",
    "name": "João Silva",
    "email": "joao@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600
  }
}
```

**Response (401 - Error):**
```json
{
  "success": false,
  "message": "Email ou senha incorretos",
  "error": "INVALID_CREDENTIALS"
}
```

---

### 3. **Requisições Autenticadas**

Após fazer login, o usuário possui um token JWT que deve ser enviado no header `Authorization`:

```http
GET /api/user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Validação do Token:**
```
┌──────────────────────────┐
│ Requisição com token     │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ Middleware verifica:             │
│ 1. Token existe?                 │
│ 2. Token é válido?               │
│ 3. Token não expirou?            │
└────────┬─────────────────────────┘
         │
    ┌────┴────┐
    │          │
 ❌ │          │ ✅
    │          │
    ▼          ▼
┌──────┐  ┌──────────────┐
│401   │  │ Processa     │
│      │  │ requisição   │
└──────┘  └────────┬─────┘
                   │
                   ▼
          ┌──────────────┐
          │ Retorna dados│
          │ com sucesso  │
          └──────────────┘
```

---

## 📁 Estrutura do Projeto

```
api-autenticacao/
├── back/                      # Backend (Node.js/Express)
│   ├── src/
│   │   ├── routes/
│   │   │   └── auth.js       # Rotas de autenticação
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js  # Validação de token
│   │   ├── models/
│   │   │   └── User.js       # Schema do usuário
│   │   └── app.js            # Aplicação principal
│   ├── .env                  # Variáveis de ambiente
│   └── package.json
│
├── front/                     # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Signup.jsx    # Página de cadastro
│   │   │   └── Login.jsx     # Página de login
│   │   ├── services/
│   │   │   └── authService.js  # Chamadas à API
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Gerenciamento de estado
│   │   └── App.jsx
│   └── package.json
│
└── README.md                  # Este arquivo
```

---

## 🚀 Como Usar

### Backend

#### Pré-requisitos:
- Node.js v14+
- npm ou yarn
- MongoDB ou PostgreSQL

#### Instalação:
```bash
cd back
npm install
```

#### Variáveis de Ambiente (.env):
```env
PORT=5000
DATABASE_URL=mongodb://localhost:27017/auth_db
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRE=1h
NODE_ENV=development
```

#### Iniciar servidor:
```bash
npm start
```

---

### Frontend

#### Instalação:
```bash
cd front
npm install
```

#### Iniciar desenvolvimento:
```bash
npm run dev
```

---

## 🔐 Segurança

### Boas Práticas Implementadas:

✅ **Senhas com Hash**: Utiliza bcrypt para criptografar senhas  
✅ **JWT Tokens**: Tokens com expiração segura  
✅ **HTTPS**: Obrigatório em produção  
✅ **CORS**: Configurado para aceitar apenas origins autorizados  
✅ **Rate Limiting**: Proteção contra força bruta  
✅ **Validação de Input**: Sanitização de dados de entrada  
✅ **Environment Variables**: Chaves secretas não commitadas  

---

## 📚 Endpoints Disponíveis

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/auth/signup` | Cadastrar novo usuário | ❌ |
| POST | `/api/auth/login` | Fazer login | ❌ |
| POST | `/api/auth/logout` | Fazer logout | ✅ |
| GET | `/api/auth/refresh` | Renovar token JWT | ✅ |
| GET | `/api/user/profile` | Obter perfil do usuário | ✅ |
| PUT | `/api/user/profile` | Atualizar perfil | ✅ |
| POST | `/api/auth/forgot-password` | Recuperar senha | ❌ |
| POST | `/api/auth/reset-password` | Resetar senha | ❌ |

---

## 🧪 Testes

```bash
# Backend
cd back
npm test

# Frontend
cd front
npm test
```

---

## 📝 Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

---

## 👤 Autor

Desenvolvido por **youknowhooo-66**

---

## 📞 Suporte

Para dúvidas ou problemas, abra uma [issue](https://github.com/youknowhooo-66/api-autenticacao/issues) no repositório.

---

**Última atualização:** 2026-05-08

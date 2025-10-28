# Task Board Backend Application

<p align="center">
  <a href="http://nestjs.com/" target="blank">
    <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
  </a>
</p>

<p align="center">Backend API untuk aplikasi Task Board - Sistem manajemen tugas modern dengan AI-powered suggestions dan automated email notifications</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-11.0.1-E0234E?logo=nestjs" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-2.76.1-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Node.js-20-339933?logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker" alt="Docker" />
</p>

---

## 📑 Daftar Isi

- [Tentang Aplikasi](#-tentang-aplikasi)
- [Fitur Utama](#-fitur-utama)
- [Tech Stack](#-tech-stack)
- [Arsitektur Aplikasi](#-arsitektur-aplikasi)
- [Struktur Folder](#-struktur-folder)
- [Instalasi & Setup](#-instalasi--setup)
- [Konfigurasi Environment](#-konfigurasi-environment)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Docker Deployment](#-docker-deployment)
- [Penjelasan Module](#-penjelasan-module)
- [Database Schema](#-database-schema)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Tentang Aplikasi

**Task Board Backend** adalah REST API yang dibangun menggunakan NestJS untuk mengelola task/tugas dengan berbagai fitur canggih. Aplikasi ini menyediakan sistem autentikasi, CRUD operations untuk task management, AI-powered task suggestions menggunakan Google Gemini AI, serta automated email notifications dengan scheduled jobs.

### 🎨 Highlights

- 🔐 **Secure Authentication** - JWT-based authentication dengan Supabase Auth
- 🤖 **AI Integration** - Smart task suggestions menggunakan Google Gemini AI
- 📧 **Email Automation** - Automated daily summary dan task notifications
- 🎯 **Sequential Task ID** - Human-readable task IDs (`task-01`, `task-02`)
- 📊 **Advanced Filtering** - Search, filter, sorting, dan pagination
- 🕐 **Scheduled Jobs** - Daily email summaries dan overdue reminders
- 📝 **API Documentation** - Interactive Swagger/OpenAPI documentation
- 🛡️ **Error Handling** - Comprehensive exception handling dengan custom filters
- 📦 **Docker Ready** - Multi-stage Dockerfile untuk production deployment

---

## ✨ Fitur Utama

### 1. 🔐 Authentication & Authorization

- User registration dengan validasi email dan password
- Login dengan JWT token generation
- User profile management
- Protected routes dengan JWT guard

### 2. 📋 Task Management

- **CRUD Operations**: Create, Read, Update, Delete tasks
- **Sequential Task ID**: Auto-generated ID dengan format `task-XX` yang:
  - Auto-generates saat task creation
  - Fills gaps ketika tasks dihapus
  - Isolated per user
- **Task Properties**:
  - Title & Description
  - Status (TODO, IN_PROGRESS, DONE)
  - Due Date tracking
  - Auto timestamps (created_at, updated_at)
- **Advanced Features**:
  - Search tasks by title/description
  - Filter by status dan due date range
  - Sort by any field (ascending/descending)
  - Pagination support
  - Task summary statistics

### 3. 🤖 AI-Powered Suggestions

- Integration dengan Google Gemini AI (gemini-2.5-flash)
- Context-aware task suggestions
- Parsing suggestions menjadi actionable tasks
- Support untuk existing tasks context

### 4. 📧 Email Notifications

- **Task Created Notification**: Email otomatis saat task dibuat
- **Daily Summary**: Email harian dengan task statistics
  - New tasks created today
  - Completed tasks
  - Overdue tasks
- **Overdue Reminders**: Notifikasi untuk task yang melewati deadline
- **Template System**: Handlebars-based email templates
- **Email Logging**: Track semua email sent/failed di database
- **Dual Provider Support**: SMTP (primary) dan Brevo API (fallback)

### 5. 🕐 Scheduled Jobs

- **Daily Summary**: Setiap hari jam 20:00 (8 PM)
- **Overdue Reminders**: Setiap hari jam 09:00 (9 AM)
- Automated background processes dengan NestJS Schedule

### 6. 🛡️ Error Handling & Logging

- Custom exception filters
- Structured error responses
- Request/response logging interceptor
- Winston-style custom logger

---

## 🛠️ Tech Stack

### Core Framework

- **[NestJS](https://nestjs.com/)** `v11.0.1` - Progressive Node.js framework
- **[TypeScript](https://www.typescriptlang.org/)** `v5.9.3` - Type-safe JavaScript
- **[Node.js](https://nodejs.org/)** `v20` - JavaScript runtime

### Database & Authentication

- **[Supabase](https://supabase.com/)** `v2.76.1` - Backend-as-a-Service
  - PostgreSQL database
  - Built-in authentication
  - Real-time subscriptions
  - Row Level Security (RLS)

### AI & External Services

- **[@google/genai](https://ai.google.dev/)** `v1.27.0` - Google Gemini AI SDK
- **[Nodemailer](https://nodemailer.com/)** `v7.0.10` - Email sending (SMTP)
- **[Axios](https://axios-http.com/)** `v1.12.2` - HTTP client for Brevo API
- **[Handlebars](https://handlebarsjs.com/)** `v4.7.8` - Email templating

### Validation & Documentation

- **[Class Validator](https://github.com/typestack/class-validator)** `v0.14.2` - DTO validation
- **[Class Transformer](https://github.com/typestack/class-transformer)** `v0.5.1` - Object transformation
- **[Swagger/OpenAPI](https://swagger.io/)** `v11.2.1` - API documentation

### Scheduling & Background Jobs

- **[@nestjs/schedule](https://docs.nestjs.com/techniques/task-scheduling)** `v6.0.1` - Cron jobs
- Node-cron for scheduled tasks

### Testing

- **[Jest](https://jestjs.io/)** `v30.0.0` - Testing framework
- **[Supertest](https://github.com/visionmedia/supertest)** `v7.0.0` - HTTP assertions
- **[@nestjs/testing](https://docs.nestjs.com/fundamentals/testing)** - NestJS testing utilities

### Code Quality

- **[ESLint](https://eslint.org/)** `v9.18.0` - Linting
- **[Prettier](https://prettier.io/)** `v3.4.2` - Code formatting
- **[TypeScript ESLint](https://typescript-eslint.io/)** `v8.20.0` - TypeScript linting rules

### DevOps

- **[Docker](https://www.docker.com/)** - Containerization
- **[Docker Compose](https://docs.docker.com/compose/)** - Multi-container orchestration

---

## 🏗️ Arsitektur Aplikasi

### 1. Arsitektur Modular (NestJS Modules)

```
┌─────────────────────────────────────────────────────────────┐
│                        AppModule                             │
│                      (Root Module)                           │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
┌───────▼───────┐ ┌─────▼─────┐ ┌───────▼────────┐
│ ConfigModule  │ │CommonModule│ │ ScheduleModule │
│   (Global)    │ │  (Global)  │ │    (Global)    │
└───────────────┘ └─────┬──────┘ └────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
┌───────▼──────┐ ┌─────▼─────┐ ┌──────▼──────┐
│  AuthModule  │ │TasksModule│ │  AiModule   │
└──────────────┘ └───────────┘ └─────────────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
             ┌──────────▼──────────┐
             │    EmailModule      │
             └─────────────────────┘
```

### 2. Layered Architecture

```
┌──────────────────────────────────────────────┐
│           Controllers Layer                   │
│  (HTTP Request Handling, Routing, DTOs)      │
└────────────────┬─────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────┐
│            Services Layer                     │
│     (Business Logic, Data Processing)        │
└────────────────┬─────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────┐
│         Data Access Layer                     │
│  (Supabase Client, Database Operations)      │
└────────────────┬─────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────┐
│    Database (Supabase/PostgreSQL)            │
└──────────────────────────────────────────────┘
```

### 3. Request Lifecycle

```
      HTTP Request
           │
           ▼
   ┌─────────────────┐
   │ Global Filters  │ ◄── Exception Handling
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │  Global Guards  │ ◄── JWT Authentication
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │  Interceptors   │ ◄── Logging, Response Transform
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │   Controller    │ ◄── Route Handler
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ ValidationPipe  │ ◄── DTO Validation
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │    Service      │ ◄── Business Logic
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │    Response     │
   └─────────────────┘
```

### 4. Design Patterns yang Digunakan

- **Dependency Injection** - Core pattern NestJS untuk loose coupling
- **Repository Pattern** - Data access abstraction via Supabase Service
- **Factory Pattern** - Email template creation
- **Strategy Pattern** - Different authentication strategies
- **Decorator Pattern** - Custom decorators untuk metadata
- **Observer Pattern** - Event-driven email notifications
- **Singleton Pattern** - Service instances managed by NestJS IoC

---

## 📁 Struktur Folder

```
backend-app/
├── src/
│   ├── main.ts                          # Application entry point
│   ├── app.module.ts                    # Root module
│   ├── app.controller.ts                # Root controller
│   ├── app.service.ts                   # Root service
│   │
│   ├── common/                          # Shared utilities & helpers
│   │   ├── dto/
│   │   │   └── pagination.dto.ts        # Pagination response DTO
│   │   ├── exceptions/
│   │   │   └── common.exceptions.ts     # Base exceptions
│   │   ├── filters/
│   │   │   ├── all-exceptions.filter.ts # Catch-all filter
│   │   │   └── http-exception.filter.ts # HTTP exception filter
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts   # Request/response logger
│   │   │   └── response.interceptor.ts  # Response transformer
│   │   ├── interfaces/
│   │   │   ├── api-response.interface.ts
│   │   │   ├── supabase-response.interface.ts
│   │   │   └── index.ts
│   │   ├── logger/
│   │   │   └── custom-logger.service.ts # Custom logger
│   │   └── utils/
│   │       ├── pagination.helper.ts     # Pagination utilities
│   │       ├── response.helper.ts
│   │       └── supabase-response.handler.ts
│   │
│   └── modules/                         # Feature modules
│       │
│       ├── auth/                        # Authentication module
│       │   ├── auth.module.ts
│       │   ├── auth.controller.ts       # POST /auth/register, /auth/login
│       │   ├── auth.service.ts          # Auth business logic
│       │   ├── dto/
│       │   │   ├── login.dto.ts         # Login validation
│       │   │   ├── register.dto.ts      # Registration validation
│       │   │   └── index.ts
│       │   ├── exceptions/
│       │   │   └── auth.exceptions.ts   # Auth-specific exceptions
│       │   └── guards/
│       │       └── jwt-auth.guard.ts    # JWT protection
│       │
│       ├── tasks/                       # Task management module
│       │   ├── tasks.module.ts
│       │   ├── tasks.controller.ts      # CRUD endpoints
│       │   ├── tasks.service.ts         # Task business logic
│       │   ├── dto/
│       │   │   ├── create-task.dto.ts
│       │   │   ├── update-task.dto.ts
│       │   │   ├── filter-task.dto.ts   # Search & filter
│       │   │   └── index.ts
│       │   └── exceptions/
│       │       └── task.exceptions.ts
│       │
│       ├── ai/                          # AI suggestions module
│       │   ├── ai.module.ts
│       │   ├── ai.controller.ts         # POST /ai/suggestions
│       │   ├── ai.service.ts            # Gemini AI integration
│       │   ├── dto/
│       │   │   └── ai-suggestion.dto.ts
│       │   └── exceptions/
│       │       └── ai.exceptions.ts
│       │
│       ├── email/                       # Email notification module
│       │   ├── email.module.ts
│       │   ├── email.service.ts         # Nodemailer + Brevo integration
│       │   ├── template.service.ts      # Handlebars templates
│       │   └── templates/
│       │       ├── task-created.hbs     # Task notification template
│       │       ├── daily-summary.hbs    # Daily summary template
│       │       └── task-overdue.hbs     # Overdue task template
│       │
│       ├── common/                      # Common services module
│       │   ├── common.module.ts
│       │   ├── supabase.service.ts      # Supabase client wrapper
│       │   ├── scheduler.service.ts     # Cron jobs
│       │   └── scheduler.controller.ts  # Scheduler endpoints
│       │
│       └── config/                      # Configuration module
│           ├── config.module.ts
│           └── config.service.ts        # Environment variables
│
├── test/                                # E2E tests
│   ├── app.e2e-spec.ts
│   ├── tasks.e2e-spec.ts
│   ├── setup-e2e.ts
│   ├── jest-e2e.json
│   └── README.md
│
├── docker-compose.yml                   # Docker orchestration
├── docker-compose.dev.yml               # Development configuration
├── docker-compose.prod.yml              # Production configuration
├── Dockerfile                           # Multi-stage build
├── Dockerfile.dev                       # Development Dockerfile
├── .env                                 # Environment variables
├── .env.example                         # Environment template
├── package.json                         # Dependencies & scripts
├── tsconfig.json                        # TypeScript config
├── tsconfig.build.json                  # Build configuration
├── nest-cli.json                        # NestJS CLI config
├── eslint.config.mjs                    # ESLint config
└── README.md                            # Documentation (this file)
```

### 📂 Module Responsibilities

| Module           | Tanggung Jawab                                            |
| ---------------- | --------------------------------------------------------- |
| **AppModule**    | Root module, orchestrates all modules                     |
| **AuthModule**   | User registration, login, JWT authentication              |
| **TasksModule**  | CRUD operations, filtering, pagination, task summaries    |
| **AiModule**     | Google Gemini AI integration, task suggestions            |
| **EmailModule**  | Email sending, template rendering, logging, dual provider |
| **CommonModule** | Shared services (Supabase, Scheduler)                     |
| **ConfigModule** | Environment configuration management                      |

---

## 🚀 Instalasi & Setup

### Prerequisites

Pastikan sudah terinstall:

- **Node.js** >= 20.x
- **npm** >= 10.x
- **Git**
- **Supabase Account** (untuk database & auth)
- **Google AI Studio Account** (untuk Gemini API key)

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd backend-app
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup Supabase Database

1. Buat project baru di [Supabase](https://supabase.com/)
2. Jalankan SQL berikut di SQL Editor:

```sql
-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'TODO',
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, task_id)
);

-- Create email_logs table
CREATE TABLE email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  message_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_email_logs_recipient ON email_logs(recipient);
CREATE INDEX idx_email_logs_created_at ON email_logs(created_at);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for tasks
CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);
```

### Step 4: Setup Google Gemini AI

1. Pergi ke [Google AI Studio](https://aistudio.google.com/)
2. Generate API key
3. Simpan API key untuk konfigurasi

### Step 5: Setup Environment Variables

Buat file `.env` di root folder:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
# Application
NODE_ENV=development
PORT=8800

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3001

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key-here

# SMTP Configuration (optional - for email notifications)
USE_SMTP=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Brevo API Configuration (optional - fallback)
BREVO_API_KEY=your-brevo-api-key-here
EMAIL_SENDER=noreply@taskboard.com
EMAIL_SENDER_NAME=Task Board App
```

### Step 6: Verify Installation

```bash
npm run build
```

Jika build berhasil, instalasi sukses! ✅

---

## ⚙️ Konfigurasi Environment

### Environment Variables Detail

| Variable               | Deskripsi                  | Required         | Default               | Example                 |
| ---------------------- | -------------------------- | ---------------- | --------------------- | ----------------------- |
| `NODE_ENV`             | Environment mode           | No               | development           | production              |
| `PORT`                 | Port aplikasi              | No               | 8800                  | 3000                    |
| `FRONTEND_URL`         | Frontend URL (CORS)        | No               | http://localhost:3001 | https://app.example.com |
| `SUPABASE_URL`         | Supabase project URL       | **Yes**          | -                     | https://xxx.supabase.co |
| `SUPABASE_SERVICE_KEY` | Supabase service role key  | **Yes**          | -                     | eyJhbGc...              |
| `GEMINI_API_KEY`       | Google Gemini API key      | **Yes**          | -                     | AIzaSy...               |
| `USE_SMTP`             | Enable real SMTP           | No               | false                 | true                    |
| `SMTP_HOST`            | SMTP server host           | If USE_SMTP=true | -                     | smtp.gmail.com          |
| `SMTP_PORT`            | SMTP server port           | If USE_SMTP=true | 587                   | 587                     |
| `SMTP_USER`            | SMTP username/email        | If USE_SMTP=true | -                     | user@gmail.com          |
| `SMTP_PASS`            | SMTP password/app password | If USE_SMTP=true | -                     | app-password            |
| `BREVO_API_KEY`        | Brevo API key (fallback)   | No               | -                     | xkeysib-...             |
| `EMAIL_SENDER`         | Email sender address       | No               | noreply@taskboard.com | -                       |
| `EMAIL_SENDER_NAME`    | Email sender name          | No               | Task Board App        | -                       |

### 📧 Email Configuration Guide

#### Option 1: SMTP Configuration (Gmail)

1. Enable 2-Factor Authentication di Google Account
2. Generate App Password:
   - Go to: Google Account → Security → 2-Step Verification → App passwords
   - Generate password untuk "Mail"
3. Configure di `.env`:

```env
USE_SMTP=true
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

#### Option 2: Brevo API Configuration (Fallback)

1. Sign up di [Brevo](https://www.brevo.com/)
2. Generate API key di Settings → API Keys
3. Configure di `.env`:

```env
BREVO_API_KEY=xkeysib-your-api-key-here
EMAIL_SENDER=noreply@yourdomain.com
EMAIL_SENDER_NAME=Your App Name
```

#### Development Mode (Mock Email)

Untuk development tanpa mengirim email real:

```env
USE_SMTP=false
```

Email akan di-log ke database dan console saja.

---

## 🏃 Menjalankan Aplikasi

### Development Mode

```bash
# Start dengan hot-reload
npm run start:dev
```

Output:

```
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Validation pipe configured
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Exception filters configured
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Interceptors configured
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Environment: development
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Backend running on http://localhost:8800
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] API base URL: http://localhost:8800/api
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Swagger docs: http://localhost:8800/docs
[Nest] 12345  - 10/25/2025, 10:00:00 AM     LOG [Bootstrap] Application started successfully!!!
```

### Production Mode

```bash
# Build aplikasi
npm run build

# Start production server
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

Aplikasi akan berjalan dalam debug mode dengan inspector di port 9229.

### Available Scripts

| Command               | Deskripsi                          |
| --------------------- | ---------------------------------- |
| `npm run start`       | Start aplikasi (no watch)          |
| `npm run start:dev`   | Development mode dengan hot-reload |
| `npm run start:debug` | Debug mode dengan Node inspector   |
| `npm run start:prod`  | Production mode                    |
| `npm run build`       | Compile TypeScript ke JavaScript   |
| `npm run format`      | Format code dengan Prettier        |
| `npm run lint`        | Lint code dengan ESLint            |
| `npm run test`        | Run unit tests                     |
| `npm run test:watch`  | Run tests dalam watch mode         |
| `npm run test:cov`    | Run tests dengan coverage report   |
| `npm run test:e2e`    | Run end-to-end tests               |

---

## 📚 API Documentation

### Swagger/OpenAPI Documentation

Setelah aplikasi berjalan, akses interactive API documentation di:

**URL**: `http://localhost:8800/docs`

![Swagger UI](https://img.shields.io/badge/Swagger-85EA2D?logo=swagger&logoColor=black)

### API Endpoints Overview

#### 🔐 Authentication (`/api/auth`)

| Method | Endpoint         | Description        | Auth Required |
| ------ | ---------------- | ------------------ | ------------- |
| POST   | `/auth/register` | Register user baru | No            |
| POST   | `/auth/login`    | Login user         | No            |
| GET    | `/auth/profile`  | Get user profile   | Yes           |

#### 📋 Tasks (`/api/tasks`)

| Method | Endpoint             | Description                         | Auth Required |
| ------ | -------------------- | ----------------------------------- | ------------- |
| GET    | `/tasks`             | Get all tasks (paginated, filtered) | Yes           |
| GET    | `/tasks/:id`         | Get task by ID                      | Yes           |
| POST   | `/tasks`             | Create new task                     | Yes           |
| PUT    | `/tasks/:id`         | Update task                         | Yes           |
| DELETE | `/tasks/:id`         | Delete task                         | Yes           |
| GET    | `/tasks/summary/all` | Get tasks summary                   | Yes           |

#### 🤖 AI (`/api/ai`)

| Method | Endpoint          | Description             | Auth Required |
| ------ | ----------------- | ----------------------- | ------------- |
| POST   | `/ai/suggestions` | Get AI task suggestions | Yes           |

### Request & Response Examples

#### 1. Register User

**Request**:

```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "johndoe"
}
```

**Response**:

```json
{
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com"
    },
    "session": {
      "access_token": "jwt-token-here",
      "refresh_token": "refresh-token-here"
    }
  }
}
```

#### 2. Login

**Request**:

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:

```json
{
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com"
    },
    "access_token": "jwt-token-here"
  }
}
```

#### 3. Create Task

**Request**:

```bash
POST /api/tasks
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive README",
  "status": "TODO",
  "due_date": "2025-10-30T00:00:00Z"
}
```

**Response**:

```json
{
  "statusCode": 201,
  "message": "Task created successfully",
  "data": {
    "id": "uuid-here",
    "task_id": "task-01",
    "user_id": "user-uuid",
    "title": "Complete project documentation",
    "description": "Write comprehensive README",
    "status": "TODO",
    "due_date": "2025-10-30T00:00:00Z",
    "created_at": "2025-10-25T10:00:00Z",
    "updated_at": "2025-10-25T10:00:00Z"
  }
}
```

#### 4. Get Tasks (with Filters)

**Request**:

```bash
GET /api/tasks?page=1&limit=10&status=TODO&search=project&sortBy=due_date&sortOrder=ASC
Authorization: Bearer <jwt-token>
```

**Response**:

```json
{
  "statusCode": 200,
  "message": "Tasks retrieved successfully",
  "data": {
    "data": [
      {
        "id": "uuid-1",
        "task_id": "task-01",
        "title": "Complete project documentation",
        "status": "TODO",
        "due_date": "2025-10-30T00:00:00Z",
        "created_at": "2025-10-25T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

#### 5. AI Suggestions

**Request**:

```bash
POST /api/ai/suggestions
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "context": "I'm planning a web development project",
  "existingTasks": "Setup development environment, Design database schema"
}
```

**Response**:

```json
{
  "statusCode": 200,
  "message": "AI suggestions generated successfully",
  "data": {
    "suggestions": "Based on your context...",
    "tasks": [
      {
        "title": "Create project wireframes",
        "description": "Design UI/UX mockups"
      },
      {
        "title": "Setup CI/CD pipeline",
        "description": "Configure automated deployment"
      }
    ]
  }
}
```

### Query Parameters

#### Pagination

- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)

#### Filtering (Tasks)

- `status` (enum): TODO | IN_PROGRESS | DONE
- `search` (string): Search in title/description
- `dueDateFrom` (ISO date): Filter tasks from this date
- `dueDateTo` (ISO date): Filter tasks until this date

#### Sorting

- `sortBy` (string): Field to sort by (created_at, title, due_date, status)
- `sortOrder` (enum): ASC | DESC

---

## 🧪 Testing

### Unit Testing

Aplikasi menggunakan **Jest** untuk unit testing dengan coverage tracking.

#### Run All Unit Tests

```bash
npm run test
```

#### Watch Mode (Development)

```bash
npm run test:watch
```

#### Generate Coverage Report

```bash
npm run test:cov
```

Output:

```
----------------------|---------|----------|---------|---------|
File                  | % Stmts | % Branch | % Funcs | % Lines |
----------------------|---------|----------|---------|---------|
All files             |   85.23 |    78.45 |   82.67 |   86.12 |
 auth                 |   92.15 |    85.32 |   90.00 |   93.45 |
  auth.service.ts     |   92.15 |    85.32 |   90.00 |   93.45 |
 tasks                |   88.76 |    82.11 |   87.50 |   89.23 |
  tasks.service.ts    |   88.76 |    82.11 |   87.50 |   89.23 |
----------------------|---------|----------|---------|---------|
```

Coverage report tersimpan di: `coverage/lcov-report/index.html`

### E2E Testing

End-to-end tests menggunakan **Supertest** untuk testing HTTP endpoints.

#### Run E2E Tests

```bash
npm run test:e2e
```

#### E2E Test Files

- `test/app.e2e-spec.ts` - Basic app tests
- `test/tasks.e2e-spec.ts` - Tasks endpoints tests

### Test Structure Example

```typescript
// Example: auth.service.spec.ts
describe('AuthService', () => {
  let service: AuthService;
  let supabaseService: SupabaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: SupabaseService,
          useValue: {
            signUp: jest.fn(),
            signIn: jest.fn(),
            from: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    supabaseService = module.get<SupabaseService>(SupabaseService);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      // Test implementation
    });

    it('should throw exception if email already exists', async () => {
      // Test implementation
    });
  });
});
```

### Test Coverage Goals

| Component    | Target Coverage |
| ------------ | --------------- |
| Services     | > 85%           |
| Controllers  | > 80%           |
| Guards       | > 90%           |
| Filters      | > 85%           |
| Interceptors | > 80%           |

### Running Specific Tests

```bash
# Run tests for specific file
npm test -- auth.service.spec.ts

# Run tests with specific pattern
npm test -- --testNamePattern="register"

# Run tests in specific folder
npm test -- src/modules/auth
```

---

## 🐳 Docker Deployment

### Docker Setup

Aplikasi include multi-stage Dockerfile untuk optimized production builds.

#### Build Docker Image

```bash
docker build -t task-board-backend .
```

#### Run dengan Docker Compose

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

### Docker Configuration

#### Dockerfile (Multi-Stage Build)

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 8800
CMD ["node", "dist/main"]
```

**Benefits**:

- 🔹 Smaller image size (production dependencies only)
- 🔹 Faster deployment
- 🔹 Secure (no source code in production image)

#### docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    container_name: task-board-backend
    build:
      context: .
      dockerfile: Dockerfile
    image: task-board-backend:latest
    ports:
      - '8800:8800'
    env_file:
      - .env
    environment:
      - NODE_ENV=production
      - PORT=8800
    restart: unless-stopped
    healthcheck:
      test:
        [
          'CMD',
          'node',
          '-e',
          "require('http').get('http://localhost:8800/api', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})",
        ]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Production Deployment Checklist

- ✅ Set `NODE_ENV=production`
- ✅ Use strong JWT secrets
- ✅ Configure production database
- ✅ Setup real SMTP or Brevo API
- ✅ Enable HTTPS
- ✅ Configure CORS untuk production domain
- ✅ Setup monitoring & logging
- ✅ Configure resource limits
- ✅ Setup backup strategy
- ✅ Test scheduled jobs
- ✅ Load testing

---

## 📖 Penjelasan Module

### 1. AuthModule

**Purpose**: Handle user authentication & authorization

**Key Components**:

- `AuthController`: Registration & login endpoints
- `AuthService`: Business logic untuk auth operations
- `JwtAuthGuard`: Protect routes dengan JWT verification
- DTOs: `RegisterDto`, `LoginDto`

**Features**:

- User registration dengan email/password
- Login dengan JWT token generation
- Password validation
- User profile retrieval

### 2. TasksModule

**Purpose**: Manage CRUD operations untuk tasks

**Key Components**:

- `TasksController`: Task CRUD endpoints
- `TasksService`: Task business logic
- DTOs: `CreateTaskDto`, `UpdateTaskDto`, `FilterTaskDto`

**Features**:

- Create/read/update/delete tasks
- Sequential task ID generation (`task-01`, `task-02`)
- Advanced filtering & search
- Pagination
- Task statistics & summaries

### 3. AiModule

**Purpose**: AI-powered task suggestions

**Key Components**:

- `AiController`: AI suggestions endpoint
- `AiService`: Google Gemini AI integration
- DTOs: `AiSuggestionDto`

**Features**:

- Context-aware suggestions menggunakan Gemini AI
- Task parsing from AI response
- Integration dengan existing tasks

### 4. EmailModule

**Purpose**: Email notifications

**Key Components**:

- `EmailService`: SMTP & Brevo integration
- `TemplateService`: Handlebars template rendering

**Features**:

- Task created notifications
- Daily summary emails
- Overdue reminders
- Email logging ke database
- Dual provider support (SMTP primary, Brevo fallback)

### 5. CommonModule

**Purpose**: Shared services

**Key Components**:

- `SupabaseService`: Database client
- `SchedulerService`: Cron jobs
- `SchedulerController`: Manual trigger endpoints

**Features**:

- Daily summary scheduler (8 PM)
- Overdue reminders scheduler (9 AM)
- Shared Supabase client untuk semua modules

### 6. ConfigModule

**Purpose**: Configuration management

**Key Components**:

- `ConfigService`: Environment variables

**Features**:

- Centralized configuration
- Type-safe environment access
- Validation

---

## 💾 Database Schema

### ERD (Entity Relationship Diagram)

```
┌─────────────────────┐
│       users         │
├─────────────────────┤
│ id (UUID) PK        │
│ email (TEXT) UNIQUE │
│ username (TEXT)     │
│ created_at          │
│ updated_at          │
└──────────┬──────────┘
           │
           │ 1:N
           │
┌──────────▼──────────┐
│       tasks         │
├─────────────────────┤
│ id (UUID) PK        │
│ user_id (UUID) FK   │
│ task_id (TEXT)      │
│ title (TEXT)        │
│ description (TEXT)  │
│ status (TEXT)       │
│ due_date (TIMESTAMPTZ) │
│ created_at          │
│ updated_at          │
└─────────────────────┘

┌─────────────────────┐
│    email_logs       │
├─────────────────────┤
│ id (UUID) PK        │
│ recipient (TEXT)    │
│ subject (TEXT)      │
│ type (TEXT)         │
│ status (TEXT)       │
│ message_id (TEXT)   │
│ error_message (TEXT)│
│ created_at          │
└─────────────────────┘
```

### Tables

#### users

| Column     | Type        | Constraints      | Description               |
| ---------- | ----------- | ---------------- | ------------------------- |
| id         | UUID        | PRIMARY KEY      | User ID (from auth.users) |
| email      | TEXT        | UNIQUE, NOT NULL | User email                |
| username   | TEXT        | -                | Display name              |
| created_at | TIMESTAMPTZ | DEFAULT NOW()    | Registration timestamp    |
| updated_at | TIMESTAMPTZ | DEFAULT NOW()    | Last update timestamp     |

**Indexes**:

- PRIMARY KEY on `id`
- UNIQUE on `email`

**RLS Policies**:

- Users can view own profile
- Users can update own profile

#### tasks

| Column      | Type        | Constraints              | Description             |
| ----------- | ----------- | ------------------------ | ----------------------- |
| id          | UUID        | PRIMARY KEY              | Task UUID               |
| user_id     | UUID        | FOREIGN KEY, NOT NULL    | Owner user ID           |
| task_id     | TEXT        | NOT NULL                 | Sequential ID (task-XX) |
| title       | TEXT        | NOT NULL                 | Task title              |
| description | TEXT        | NULLABLE                 | Task description        |
| status      | TEXT        | NOT NULL, DEFAULT 'TODO' | TODO/IN_PROGRESS/DONE   |
| due_date    | TIMESTAMPTZ | NULLABLE                 | Task deadline           |
| created_at  | TIMESTAMPTZ | DEFAULT NOW()            | Creation timestamp      |
| updated_at  | TIMESTAMPTZ | DEFAULT NOW()            | Last update timestamp   |

**Constraints**:

- UNIQUE(user_id, task_id) - Unique task_id per user
- FOREIGN KEY user_id REFERENCES users(id) ON DELETE CASCADE

**Indexes**:

- PRIMARY KEY on `id`
- INDEX on `user_id`
- INDEX on `status`
- INDEX on `due_date`

**RLS Policies**:

- Users can view own tasks
- Users can insert own tasks
- Users can update own tasks
- Users can delete own tasks

#### email_logs

| Column        | Type        | Constraints   | Description                       |
| ------------- | ----------- | ------------- | --------------------------------- |
| id            | UUID        | PRIMARY KEY   | Log entry ID                      |
| recipient     | TEXT        | NOT NULL      | Email recipient                   |
| subject       | TEXT        | NOT NULL      | Email subject                     |
| type          | TEXT        | NOT NULL      | task_notification / daily_summary |
| status        | TEXT        | NOT NULL      | sent / failed                     |
| message_id    | TEXT        | NULLABLE      | SMTP message ID                   |
| error_message | TEXT        | NULLABLE      | Error if failed                   |
| created_at    | TIMESTAMPTZ | DEFAULT NOW() | Log timestamp                     |

**Indexes**:

- PRIMARY KEY on `id`
- INDEX on `recipient`
- INDEX on `created_at`

**RLS Policies**:

- Service role only (no user access)

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

### Development Workflow

1. **Fork repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Make changes**:
   - Write clean, readable code
   - Follow existing code style
   - Add tests untuk new features
   - Update documentation jika perlu
4. **Test changes**:
   ```bash
   npm run lint
   npm run test
   npm run test:e2e
   ```
5. **Commit**: `git commit -m 'feat: add amazing feature'`
6. **Push**: `git push origin feature/amazing-feature`
7. **Open Pull Request**

### Commit Convention

Gunakan [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: bug fix
docs: documentation update
test: add tests
refactor: code refactoring
style: formatting changes
chore: maintenance tasks
```

### Code Standards

- **TypeScript**: Strict mode enabled
- **Formatting**: Prettier (auto-format on save)
- **Linting**: ESLint dengan TypeScript rules
- **Naming Conventions**:
  - Classes: PascalCase (e.g., `TasksService`)
  - Functions/Variables: camelCase (e.g., `findAllTasks`)
  - Constants: UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`)
  - Files: kebab-case (e.g., `tasks.service.ts`)

### Pull Request Checklist

- [ ] Code follows project style guidelines
- [ ] All tests passing
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] No console.log statements (use Logger)
- [ ] Environment variables documented
- [ ] Breaking changes documented

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 Satrio Nugroho

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📞 Contact & Support

**Author**: Satrio Nugroho

**Project Repository**: [taskboard-backend](https://github.com/Nugroho-00/taskboard-backend)

### Getting Help

Jika ada pertanyaan atau issues:

1. Check [Documentation](#-daftar-isi)
2. Browse [Issues](https://github.com/Nugroho-00/taskboard-backend/issues)
3. Create new issue dengan:
   - Clear title
   - Detailed description
   - Steps to reproduce (untuk bugs)
   - Expected vs actual behavior
   - Environment info (OS, Node version, dll)

---

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Amazing framework
- [Supabase](https://supabase.com/) - Backend as a Service
- [Google AI](https://ai.google.dev/) - Gemini AI API
- [Brevo](https://www.brevo.com/) - Email service provider
- All open-source contributors

---

<p align="center">Made with ❤️ using NestJS</p>
<p align="center">⭐ Star this repo if you find it helpful!</p>

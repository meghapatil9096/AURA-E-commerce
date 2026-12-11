# AURA E-Commerce (Java Spring Boot + React)

A full-stack e-commerce application where **users** browse the public storefront (`/`) and **admins** manage products via dedicated URL routing (`/admin`).

## Architecture

- **Backend (`backend/`)**: Java 17, Spring Boot 3, Spring Data JPA, Spring Security (stateless HMAC-SHA256 JWT), Bean Validation, and H2 file-backed database (`./data/ecommerce`).
- **Frontend (`frontend/`)**: React 19, Vite, React Router v7.

### URL Routing & Access Control

| Route | Audience | Description |
| --- | --- | --- |
| `/` | Public / Users | Storefront catalog with search, category filters, and shopping bag |
| `/products/:id` | Public / Users | Product detail view |
| `/admin/login` | Admin | Admin sign-in page |
| `/admin` | Admin (protected) | Add, edit, toggle visibility, and delete products |

The user storefront has **no navigation links to `/admin`** — admin access is strictly via the `/admin` URL route and protected by JWT authentication on both the frontend route guard and backend `/api/admin/**` endpoints.

## Running Locally

### 1. Backend (Spring Boot)

Requires **Java 17+** and **Maven 3.9+**:

```powershell
cd backend
mvn spring-boot:run
```

If your current PowerShell session does not recognize `mvn` after installing Maven, either open a new terminal or run:

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
mvn spring-boot:run
```

Or invoke Maven directly by its full path:

```powershell
C:\Users\Client\.tools\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

The API starts on `http://localhost:8080` and seeds 6 sample products on first boot.

Default admin credentials (override with `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `JWT_SECRET` environment variables):
- **Username:** `admin`
- **Password:** `admin123`

### 2. Frontend (React + Vite)

Requires **Node.js 18+**:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` for the user storefront, or `http://localhost:5173/admin` for the admin portal.

## Database

The backend uses an embedded **H2 file-backed database** (configured in [application.properties](file:///c:/personal/e-commerce/backend/src/main/resources/application.properties)), so products persist across server restarts in `backend/data/`.

- **Database Engine**: H2 (`org.h2.Driver`)
- **JDBC URL**: `jdbc:h2:file:./data/ecommerce`
- **Username**: `sa`
- **Password**: *(empty)*
- **H2 Console**: `http://localhost:8080/h2-console` (while the backend is running)

# RateMyStore — Full Stack Store Rating Platform

A full-stack web application that allows users to submit ratings for registered stores. Built with **Node.js/Express**, **PostgreSQL/Sequelize**, and **ReactJS**.

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Node.js, Express.js                 |
| Database  | PostgreSQL + Sequelize ORM          |
| Frontend  | React.js (Create React App)         |
| Auth      | JWT (JSON Web Tokens) + bcryptjs    |
| Validation| express-validator (backend), custom (frontend) |

---

## Features by Role

### System Administrator
- Dashboard with total users, stores, and ratings count
- Add new admin users, normal users, and store owners
- View and filter all users (by name, email, address, role)
- View and filter all stores (by name, email, address)
- View user detail — store owners also show their store's average rating
- Sortable tables (ascending/descending)

### Normal User
- Register and log in
- Browse all stores with search by name and address
- See overall store rating and their own submitted rating
- Submit a new rating (1–5 stars) for any store
- Modify an existing rating
- Update account password

### Store Owner
- Log in and view their store's dashboard
- See average rating of their store
- View list of users who rated their store with individual ratings
- Update account password

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js        # Sequelize PostgreSQL connection
│   │   ├── controllers/
│   │   │   ├── authController.js  # Register, login, password update
│   │   │   ├── adminController.js # Admin CRUD operations
│   │   │   ├── storeController.js # Store browsing and ratings
│   │   │   └── ownerController.js # Store owner dashboard
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT authentication & role authorization
│   │   │   └── validation.js      # Input validation rules
│   │   ├── models/
│   │   │   ├── User.js            # User model (admin/user/store_owner)
│   │   │   ├── Store.js           # Store model
│   │   │   ├── Rating.js          # Rating model (user ↔ store)
│   │   │   └── index.js           # Associations
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── admin.js
│   │   │   ├── stores.js
│   │   │   └── owner.js
│   │   └── index.js               # App entry point + DB sync + seed
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── Layout.js         # Page wrapper with sidebar
    │   │       ├── Sidebar.js        # Role-based navigation
    │   │       ├── ProtectedRoute.js # Auth + role guard
    │   │       ├── Stars.js          # Star rating display
    │   │       └── RatingInput.js    # Interactive star input
    │   ├── context/
    │   │   └── AuthContext.js        # Global auth state
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── ChangePassword.js
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.js
    │   │   │   ├── AdminUsers.js
    │   │   │   └── AdminStores.js
    │   │   ├── user/
    │   │   │   └── UserStores.js
    │   │   └── owner/
    │   │       └── OwnerDashboard.js
    │   ├── utils/
    │   │   └── api.js               # Axios instance with interceptors
    │   ├── App.js                   # Routes
    │   ├── index.js
    │   └── index.css                # Global styles & design tokens
    └── package.json
```

---

## Database Schema

### users
| Column    | Type         | Notes                            |
|-----------|--------------|----------------------------------|
| id        | SERIAL PK    |                                  |
| name      | VARCHAR(60)  | 20–60 chars                      |
| email     | VARCHAR      | Unique                           |
| password  | VARCHAR      | bcrypt hashed                    |
| address   | VARCHAR(400) |                                  |
| role      | ENUM         | admin / user / store_owner       |
| createdAt | TIMESTAMP    |                                  |
| updatedAt | TIMESTAMP    |                                  |

### stores
| Column    | Type         | Notes                            |
|-----------|--------------|----------------------------------|
| id        | SERIAL PK    |                                  |
| name      | VARCHAR(60)  | 20–60 chars                      |
| email     | VARCHAR      | Unique                           |
| address   | VARCHAR(400) |                                  |
| owner_id  | FK → users   | Nullable                         |
| createdAt | TIMESTAMP    |                                  |
| updatedAt | TIMESTAMP    |                                  |

### ratings
| Column    | Type       | Notes                              |
|-----------|------------|------------------------------------|
| id        | SERIAL PK  |                                    |
| user_id   | FK → users |                                    |
| store_id  | FK → stores|                                    |
| rating    | INTEGER    | 1–5                                |
| createdAt | TIMESTAMP  |                                    |
| updatedAt | TIMESTAMP  |                                    |
|           |            | UNIQUE(user_id, store_id)           |

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- PostgreSQL 14+

### 1. Clone the repository
```bash
git clone <repo-url>
cd store-rating-app
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm run dev
```

The server will start on `http://localhost:5000`.

On first start, the database tables are auto-created and a default admin account is seeded:
- **Email:** admin@storerating.com
- **Password:** Admin@1234

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

The React app starts on `http://localhost:3000`.

---

## API Endpoints

### Auth
| Method | Endpoint                   | Access     |
|--------|----------------------------|------------|
| POST   | /api/auth/register         | Public     |
| POST   | /api/auth/login            | Public     |
| GET    | /api/auth/me               | Any logged in |
| PATCH  | /api/auth/update-password  | Any logged in |

### Admin
| Method | Endpoint             | Description              |
|--------|----------------------|--------------------------|
| GET    | /api/admin/dashboard | Stats overview           |
| GET    | /api/admin/users     | List users (filterable)  |
| GET    | /api/admin/users/:id | User details             |
| POST   | /api/admin/users     | Create user              |
| GET    | /api/admin/stores    | List stores (filterable) |
| POST   | /api/admin/stores    | Create store             |

### Stores (Normal User)
| Method | Endpoint                        | Description         |
|--------|---------------------------------|---------------------|
| GET    | /api/stores                     | List stores         |
| POST   | /api/stores/:storeId/ratings    | Submit rating       |
| PATCH  | /api/stores/:storeId/ratings    | Update rating       |

### Owner
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | /api/owner/dashboard  | Store dashboard     |

---

## Form Validation Rules

| Field    | Rule                                                                 |
|----------|----------------------------------------------------------------------|
| Name     | Min 20 characters, Max 60 characters                                 |
| Email    | Standard email format                                                |
| Password | 8–16 characters, at least 1 uppercase letter, 1 special character   |
| Address  | Max 400 characters                                                   |
| Rating   | Integer between 1 and 5                                              |

---

## Security Practices
- Passwords are hashed with **bcrypt** (cost factor 12)
- Authentication via **JWT** (7-day expiry)
- Role-based access control on all protected routes
- Input validation on both frontend and backend
- SQL injection protection via Sequelize ORM parameterized queries
- CORS configured for frontend origin only

# FullStack Project 6 — React + Express + MySQL

A full-stack SPA built with **React + Vite** (frontend) and **Node.js + Express + MySQL** (backend).  
Migrated from Project 5's local json-server to a real MySQL database with RESTful API.

---

## 🚀 Getting Started

> **Prerequisites:** Node.js (v18+) and MySQL (v8+) must be installed.

### Step 1 — Create the Database

```bash
cd server
mysql -u root -p < schema.sql
```

This creates the `fullstack_project6` database, all tables, and seeds 10 users + sample data.

### Step 2 — Configure Environment

Edit `server/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=fullstack_project6
DB_PORT=3306
PORT=5000
```

### Step 3 — Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 4 — Run the App (Two Terminals)

**Terminal 1 — Backend (Express + MySQL)**

```bash
cd server
npm run dev
```

Server starts on **http://localhost:5000**.

**Terminal 2 — Frontend (React + Vite)**

```bash
cd client
npm run dev
```

Client opens at **http://localhost:5173**.

---

## 🔑 Default Login Credentials

Username = `username` field, Password = `website` field from JSONPlaceholder.

| Username         | Password (website) |
| ---------------- | ------------------ |
| Bret             | hildegard.org      |
| Antonette        | anastasia.net      |
| Samantha         | ramiro.info        |
| Karianne         | kale.biz           |
| Kamren           | demarco.info       |
| Leopoldo_Corkery | ola.org            |
| Elwyn.Skiles     | elvis.io           |
| Maxime_Nienow    | jacynthe.com       |
| Delphine         | conrad.com         |
| Moriah.Stanton   | ambrose.net        |

---

## 📋 Features

| Feature               | Details                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| **Auth**              | Login (username + password verified against `passwords` table), 2-step Registration |
| **Session**           | Persisted in `localStorage` — survives page refresh                     |
| **Last Path**         | Restored after refresh                                                  |
| **Todos**             | List, search, sort (ID/Title/Status), add, toggle, edit, delete         |
| **Posts**             | All Posts / My Posts toggle, add, edit, delete (ownership enforced)      |
| **Comments**          | Per-post, add/edit/delete own comments (matched by email)               |
| **Albums**            | List with preview images, add new albums                                |
| **Photos**            | Progressive loading — 12 at a time with "Load More", CRUD              |
| **Caching**           | In-memory TTL cache (5 min) — no redundant API calls                   |
| **Privacy**           | Typing another user's ID in the URL redirects back                      |
| **Authorization**     | Users can only PUT/DELETE their own posts and comments                  |
| **Informative URLs**  | `/users/:id/albums/:id/photos`                                          |

---

## 🗄️ Database Schema

```
fullstack_project6
├── users          — user profiles (flattened address/company/geo)
├── passwords      — separated auth table (FK → users.id)
├── todos          — userId, title, completed
├── posts          — userId, title, body
├── comments       — postId, name, email, body
├── albums         — userId, title
└── photos         — albumId, title, url, thumbnailUrl
```

---

## 🗂 Project Structure

```
FullStack-Project6/
├── client/                        # React frontend (Vite)
│   ├── src/
│   │   ├── api/api.js             # All fetch helpers (→ localhost:5000)
│   │   ├── cache/cache.js         # In-memory TTL cache
│   │   ├── context/AuthContext.jsx # Auth state + localStorage
│   │   ├── components/Layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── RegisterPage.jsx
│   │       ├── HomePage.jsx
│   │       ├── InfoPage.jsx
│   │       ├── TodosPage.jsx
│   │       ├── PostsPage.jsx
│   │       ├── PostDetailPage.jsx
│   │       ├── AlbumsPage.jsx
│   │       └── PhotosPage.jsx
│   └── package.json
├── server/                        # Express backend
│   ├── server.js                  # Entry point + middleware
│   ├── db.js                      # MySQL connection pool
│   ├── schema.sql                 # Database + seed data
│   ├── .env                       # MySQL credentials
│   ├── routes/
│   │   ├── auth.js                # POST /login, /register
│   │   ├── users.js               # GET /users, /users/:id
│   │   ├── todos.js               # CRUD /todos
│   │   ├── posts.js               # CRUD /posts (ownership check)
│   │   ├── comments.js            # CRUD /comments (ownership check)
│   │   ├── albums.js              # GET/POST /albums
│   │   └── photos.js              # CRUD /photos (paginated)
│   └── package.json
└── README.md
```

---

## 🔧 Re-seed the Database

If you need to reset all data to the defaults:

```bash
cd server
mysql -u root -p < schema.sql
```

---

## 🌐 API Endpoints

| Method | Route                        | Description                    |
| ------ | ---------------------------- | ------------------------------ |
| POST   | `/login`                     | Authenticate user              |
| POST   | `/register`                  | Create new user + password     |
| GET    | `/users`                     | All users (?username= filter)  |
| GET    | `/users/:id`                 | Single user                    |
| GET    | `/todos?userId=X`            | Todos by user                  |
| POST   | `/todos`                     | Create todo                    |
| PUT    | `/todos/:id`                 | Update todo                    |
| DELETE | `/todos/:id`                 | Delete todo                    |
| GET    | `/posts`                     | All posts (?userId= filter)    |
| GET    | `/posts/:id`                 | Single post                    |
| POST   | `/posts`                     | Create post                    |
| PUT    | `/posts/:id`                 | Update post (ownership check)  |
| DELETE | `/posts/:id`                 | Delete post (ownership check)  |
| GET    | `/comments?postId=X`         | Comments by post               |
| GET    | `/posts/:postId/comments`    | Comments (nested route)        |
| POST   | `/comments`                  | Create comment                 |
| PUT    | `/comments/:id`              | Update comment (ownership)     |
| DELETE | `/comments/:id`              | Delete comment (ownership)     |
| GET    | `/albums?userId=X`           | Albums by user                 |
| GET    | `/albums/:id`                | Single album                   |
| POST   | `/albums`                    | Create album                   |
| GET    | `/photos?albumId=X&page=&limit=` | Paginated photos           |
| POST   | `/photos`                    | Create photo                   |
| PUT    | `/photos/:id`                | Update photo                   |
| DELETE | `/photos/:id`                | Delete photo                   |

# Helpdesk Ticketing System

A lightweight, full-stack helpdesk and support ticketing application built with **Node.js (Express)**, **MySQL**, and **React (Vite)** (styled with Pico.css). Built to demonstrate clean RESTful API design, role-based access control (RBAC), JWT authentication, dynamic filtering, and pagination with a minimal, responsive interface.

## Key Features

- **JWT Authentication & Role-Based Access Control (RBAC):** Passwords hashed with `bcrypt`, stateless `Bearer` token authentication via Express middleware (`requireAuth`, `requireAdmin`), and role-scoped visibility (users manage their own tickets, while admins oversee and moderate all tickets).

- **Ticket Management & Dynamic Filtering:** Full ticket lifecycle management with keyword search, priority (`low`, `medium`, `high`) and status (`open`, `in_progress`, `closed`) filtering, and server-side pagination.

- **Dashboard Statistics & Comment Threads:** Aggregated ticket statistics (`open`, `in_progress`, `closed`, `total`), threaded ticket comments with admin badges, and automatic comment locking on closed tickets.

- **RESTful JSON API & Validation:** Consistent `{ "response": ... }` response format with proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), strict input/type validation, and sanitized error handling.

- **SQL Injection Prevention & Referential Integrity:** Parameterized queries with `mysql2` connection pooling and cascading foreign keys (`ON DELETE CASCADE`) across `users`, `tickets`, and `comments`.

- **Clean React Frontend:** Centralized `fetch` API client with automatic Bearer token injection and `401` session expiration handling, built with a lightweight [Pico.css](https://picocss.com/) UI.

## Tech Stack

- **Backend:** Node.js, Express, MySQL (`mysql2`), `jsonwebtoken`, `bcrypt`, `cors`, `dotenv`

- **Frontend:** React (Vite), [Pico.css](https://picocss.com/)

## API Endpoints

| Method | Endpoint | Auth | Description |

| :--- | :--- | :--- | :--- |

| `POST` | `/api/register` | Public | Register a new user account |

| `POST` | `/api/login` | Public | Authenticate user and receive a JWT |

| `GET` | `/api/me` | Bearer | Get the currently authenticated user's profile and role |

| `GET` | `/api/tickets/stats` | Bearer | Get ticket counts grouped by status |

| `GET` | `/api/tickets` | Bearer | List tickets with `search`, `priority`, `status`, and `page` query params |

| `POST` | `/api/tickets` | Bearer | Create a new support ticket (`title`, `description`, `priority`) |

| `GET` | `/api/tickets/:id` | Bearer | Get details of a specific ticket |

| `PATCH` | `/api/tickets/:id/status` | Admin | Update a ticket's status (`open`, `in_progress`, `closed`) |

| `DELETE` | `/api/tickets/:id` | Admin | Delete a ticket and its associated comments |

| `GET` | `/api/tickets/:id/comments` | Bearer | List all comments for a specific ticket |

| `POST` | `/api/tickets/:id/comments` | Bearer | Add a comment to an active ticket |

## Setup & Installation

1. Clone the repository:

   ```bash

   git clone https://github.com/mrtkcetin/nodejs-react-helpdesk-app.git

   cd nodejs-react-helpdesk-app

   ```

2. Create a MySQL database and import `server/database.sql` (includes schema and sample seed data).

3. Configure and start the backend:

   ```bash

   cd server

   npm install

   ```

   Create a `.env` file in `server/` (see `server/.env.example`):

   ```env

   PORT=3000

   DB_HOST=localhost

   DB_USER=root

   DB_PASS=your_password

   DB_NAME=your_database

   JWT_SECRET=your_jwt_secret

   ```

   Start the server:

   ```bash

   npm run dev

   ```

4. Configure and start the frontend:

   ```bash

   cd ../client

   npm install

   ```

   Create a `.env` file in `client/` (see `client/.env.example`):

   ```env

   VITE_API_URL=http://localhost:3000

   ```

   Start the dev server:

   ```bash

   npm run dev

   ```

5. **Admin Role Setup (Optional):**

   Register a new account via the UI, then promote it to admin in MySQL to test admin-only features (status updates, ticket deletion, viewing all tickets):

   ```sql

   UPDATE users SET role = 'admin' WHERE username = 'your_username';

   ```

## Screenshots
<img width="3392" height="1204" alt="Screenshot 2026-12-18 043005" src="https://github.com/user-attachments/assets/d6665a9a-0af7-47d5-ad04-b8bf71b4f740" />
<img width="1051" height="949" alt="Screenshot 2026-12-18 043040" src="https://github.com/user-attachments/assets/d1d2b0e1-db3a-46de-b3b2-3d1753d4cf13" />
<img width="996" height="705" alt="Screenshot 2026-12-18 043139" src="https://github.com/user-attachments/assets/f1c8de30-ff96-4ae6-ba83-b612f4ef25f7" />

# Project Name: Quick Notes App

## Purpose

This application allows users to store, organize, and manage short personal notes online.

## Intended User

Students and professionals looking for a simple tool to write down quick thoughts.

## Key Features

* User registration and login
* Create, view, search, and delete personal notes scoped to the logged-in user
* Update account details (`userName`, `email`, and `password`) and log out

---

## Database Design & ERD

### Business Rules

1. A **USER** may create any number of **NOTES**.
2. Each **NOTE** must be created by exactly one **USER**.

### Entity Relationship Diagram (ERD)
![Entity Relationship Diagram](./database/images/er-diagram.png)

### Relations and Normalization

The formal relational schema derived from the ERD is structured as follows:

* **`users`** (`user_id` (PK), `userName`, `first_name`, `last_name`, `email`, `password_hash`, `created_at`)
* **`notes`** (`note_id` (PK), `user_id` (FK), `note_text`, `created_at`)

**Normalization Analysis:**

* **First Normal Form (1NF):** All attributes contain atomic, single-valued data, and every table has a defined primary key (`user_id` and `note_id`) ensuring row uniqueness.
* **Second Normal Form (2NF):** Both relations are in 1NF, and their primary keys consist of a single column (`user_id` and `note_id`), completely eliminating any partial functional dependencies.
* **Third Normal Form (3NF):** There are no transitive dependencies; all non-key attributes in both tables depend directly and solely on their respective primary keys.

---

## Database Implementation

* **Relational Database System:** MySQL Community Edition
* **Implemented Tables:** `users` and `notes`
* **Table Relationship:** The `users` table acts as the parent entity holding account information. The `notes` table acts as the child entity, utilizing a foreign key (`user_id`) that references `users(user_id)` in a One-to-Many relationship (one user can create multiple notes, but each note belongs to a single user).
* **Schema File:** [View schema.sql](./database/schema.sql)

### Table Creation Output
![Table Creation Success](./database/screenshots/table-creation.png)

### Show Tables Output
![Show Tables Output](./database/screenshots/show-tables.png)

---

## Project Setup and Execution

Follow these steps from a clean machine to set up and run the project locally:

### 1. Prerequisites

* **Node.js** (v18+ recommended) and **npm** installed.
* **MySQL Server** installed and running locally.

### 2. Clone the Repository and Install Dependencies

```bash
git clone https://github.com/jtownsend4305/web-and-database-project.git
cd web-and-database-project
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory of the project (this file is listed in `.gitignore` so credentials are not pushed to GitHub) and add your local MySQL configuration:

```env
MYSQL_HOST=localhost
MYSQL_USERNAME=root
MYSQL_PSWD=your_mysql_password
MYSQL_DB=quick_notes_db
PORT=3000
```

### 4. Set Up the MySQL Database

Start your MySQL service and run `database/schema.sql` to create the `quick_notes_db` database and its `users` and `notes` tables:

```bash
mysql -u root -p < database/schema.sql
```

*(If `database/schema.sql` only creates tables rather than the database itself, run `CREATE DATABASE IF NOT EXISTS quick_notes_db; USE quick_notes_db;` first.)*

### 5. Start the Express Server

Run the Express server from the project root:

```bash
node index.js
```

Once started, the console will log:

```text
Server started on port 3000!
```

### 6. Use the Application in the Browser

Open your browser and visit:

* Registration page: `http://localhost:3000/register.html`
* Login page: `http://localhost:3000/login.html`
* Notes page: `http://localhost:3000/notes.html`

Registering or logging in stores the logged-in user details in `localStorage` and redirects to `notes.html`, where authenticated users can create notes persisted in MySQL via `fetch()` (`POST /notes/create`).

---

## Future Work and Enhancements

- **Inline Note Editing & Grid Layout:** Add UI controls to edit existing notes (`PUT /notes/update/:id`), optional note titles, and a responsive multi-column grid view.
- **Confirmation & Credential Safeguards:** Add confirmation prompts before irreversible actions (such as deleting a note), double-entry confirmation when changing passwords, and current-password verification when changing email or password.
- **Session or Token Authentication:** Move from client-side `localStorage` user state to server-managed sessions or JSON Web Tokens (JWT) with server-side ownership checks on note and user routes.
- **Account Deletion & Richer Validation:** Add a UI option for account deletion (`DELETE /users/delete/:id`), stronger client/server input validation, and clear visual error/success banners.
# Smart Study Flashcards

![Node.js](https://img.shields.io/badge/Node.js-Express%204-339933?style=flat&logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite3-003B57?style=flat&logo=sqlite&logoColor=white)
![JavaScript](https://img.shields.io/badge/Frontend-Vanilla%20JS%20%2B%20CSS3-F7DF1E?style=flat&logo=javascript&logoColor=111827)
![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg?style=flat)

A lightweight, full-stack flashcards application built with **Node.js**, **Express**, **SQLite3**, and **Vanilla JavaScript**. Supports animated 3D flip cards, difficulty filtering, focused **Study Hard** mode, full CRUD via a REST API, and persistent local SQLite storage.

---

## Features

- **Flashcard CRUD** — Create, edit, and delete flashcards with instant UI updates.
- **Difficulty Filtering & Hard Mode** — Tag cards as `Easy`, `Medium`, or `Hard` and jump straight into Hard-only review sessions.
- **Persistent SQLite Storage** — Cards persist across page refreshes and server restarts in `database.sqlite`.
- **3D Card UI & Validation** — Smooth CSS3 3D flip animations, responsive layout, trimmed required fields, difficulty enforcement, and duplicate question-answer prevention on both client and server.

---

## Project Structure

```text
Technical-Assessment-Persistent-mini-app/
├── config/db.js       # SQLite connection & table initialization
├── routes/cards.js    # Flashcard CRUD REST API routes
├── public/
│   ├── index.html
│   ├── style.css      # Responsive styling & 3D flip animations
│   └── app.js         # Client state & API integration
├── server.js          # Express entry point
├── package.json
└── ANSWERS.md         # Technical assessment write-up
```

---

## Getting Started

```bash
git clone https://github.com/zayn88214/Technical-Assessment-Persistent-mini-app.git
cd Technical-Assessment-Persistent-mini-app
npm install
npm run dev   # Uses node --watch server.js (auto-restart)
```

For production start: `npm start`. Then open **http://localhost:3000**.

---

## REST API Reference

Base URL: `/api/cards`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/cards` | List all flashcards (supports `?difficulty=Easy\|Medium\|Hard`) |
| `GET` | `/api/cards/study-hard` | Return only `Hard` difficulty flashcards |
| `POST` | `/api/cards` | Create a flashcard (`{ question, answer, difficulty }`) |
| `PUT` | `/api/cards/:id` | Update an existing flashcard |
| `DELETE` | `/api/cards/:id` | Delete a flashcard |

### SQLite Schema (`flashcards`)

| Column | Type |
| :--- | :--- |
| `id` | `INTEGER PRIMARY KEY` |
| `question` | `TEXT` |
| `answer` | `TEXT` |
| `difficulty` | `TEXT` (`Easy` / `Medium` / `Hard`) |
| `createdAt` | `DATETIME` |

---

## License

MIT

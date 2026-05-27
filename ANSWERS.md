# Technical Assessment Answers

## 1. How to run

To run the application on a fresh machine:

1.  **Clone / Navigate** to the project directory:
    ```bash
    cd "d:/New folder"
    ```
2.  **Install dependencies** using Node Package Manager:
    ```bash
    npm install
    ```
3.  **Start the server** in development mode:
    ```bash
    npm run dev
    ```
    Alternatively, for standard production execution:
    ```bash
    npm start
    ```
4.  **Open in your browser** at:
    `http://localhost:3000`

SQLite databases initialize automatically on startup, so there are no database migrations, seeding, or docker configurations required.

---

## 2. Stack Choice

I chose **Node.js/Express.js**, **SQLite**, and **Vanilla HTML/CSS/JavaScript**. Here's why:

*   **SQLite for the database** - I didn't want to deal with setting up PostgreSQL or MongoDB locally. SQLite just saves everything to a single file on the computer, so it works everywhere without any setup. It still has real SQL and data protection.
*   **Express.js for the backend** - It's the easiest way to set up REST API routes and serve files. I could organize my code clearly with separate files for routes and configs.
*   **Vanilla JavaScript and CSS** - No React, no build tools. This keeps everything simple and fast. The app loads instantly. Plus, CSS transforms let me do the smooth 3D card flip animation without needing a framework.

---

## 3. Real Edge Case Implementation

I handled some tricky situations where users might accidentally break things:

### The Problem
*   Users could paste in spaces and submit blank cards (like `"    "`).
*   Someone could accidentally create the same card twice.

### How I Fixed It

1.  **Trim whitespace** - In [routes/cards.js](file:///d:/New%20folder/routes/cards.js#L44-L46), I use `.trim()` to remove extra spaces:
    ```javascript
    question = typeof question === 'string' ? question.trim() : '';
    answer = typeof answer === 'string' ? answer.trim() : '';
    ```

2.  **Block empty submissions** - In [routes/cards.js](file:///d:/New%20folder/routes/cards.js#L49-L51), if either field is empty, I send a 400 error:
    ```javascript
    if (!question || !answer) {
      return res.status(400).json({ error: 'Question and answer cannot be empty or solely whitespace.' });
    }
    ```

3.  **Prevent duplicates** - In [routes/cards.js](file:///d:/New%20folder/routes/cards.js#L59-L68), I check the database to see if that exact card already exists:
    ```javascript
    db.get(
      'SELECT id FROM flashcards WHERE question = ? AND answer = ?',
      [question, answer],
      (err, row) => { ... }
    );
    ```
    If it exists, I return a 409 error so users know not to add it again.

---

## 4. AI Usage

I used AI as a coding assistant to help me build this project. Rather than just copy-pasting code, I used it to:
*   Help organize my project folder structure (putting configs, routes, and static files in separate directories).
*   Suggest better ways to build the UI with CSS, like using HSL colors and CSS Grid instead of using a framework like Tailwind.
*   Help me add validation checks to make sure the backend and frontend stay in sync (like checking for empty fields and duplicate cards).

The AI explained concepts that I didn't understand at first, like how 3D CSS transforms work for the card flip animation, and helped me debug when things broke. I still wrote most of the core logic myself and reviewed everything AI suggested to make sure it made sense.

---

## 5. Honest Gap

If I had more time, I would want to add:

1. **Database migrations** - Right now I'm just running SQL code directly when the app starts. If the database got more complicated (like adding user accounts or study schedules), this would break on older databases. I should learn tools like Knex or Sequelize that handle database schema changes properly.

2. **Automated tests** - I manually tested all the features (creating cards, editing, deleting, filtering, etc.) and it works. But I didn't write any automated tests with Jest or Supertest. This means if I change the code later, I might accidentally break something without realizing it.

Currently my testing is just me clicking around the app and checking if things work. For a real project, I'd need proper tests to catch bugs automatically.

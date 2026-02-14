# Portfolio Web Application

A fully functional, deployment-ready portfolio website built with React.js + Tailwind CSS (Frontend), Node.js/Express.js (Backend), and MySQL (Database).

## Prerequisites
- Node.js (v14 or higher)
- MySQL Server

## Setup Instructions

### 1. Database Setup
1. Open your MySQL client (Workbench, Command Line, etc.).
2. Create a new database named `portfolio_db`.
3. Run the SQL script located at `server/dbschema.sql` to create tables and seed initial data.

### 2. Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - A `.env` file has been created for you with default values.
   - Open `.env` and update `DB_PASSWORD` with your actual MySQL password.
4. Start the server:
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit `http://localhost:5173`.

**Note:** This project uses Tailwind CSS v3 with CommonJS configuration files (`.cjs`) to ensure compatibility with Vite in this environment.

## Features
- **Responsive Design**: Mobile-first approach using Tailwind CSS.
- **Dark UI**: Cyan/neon blue accents with glassmorphism.
- **Puzzle Animations**: Custom Framer Motion animations.
- **Dynamic Content**: Fetches Projects and Skills from backend API (with fallback to static data).
- **Contact Form**: Functional API endpoint for messages.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: MySQL

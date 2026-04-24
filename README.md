# Github link --> https://github.com/Mekethy/focus-quest.git(I didnt know how else to submit a link for code submission)

# Focus Quest 

A gamified motivation and wellbeing web application that transforms real-world tasks into quests, tracks user consistency through streaks, and encourages self-reflection — all with a supportive, non-punitive design.

## Core Features Implemented

- User registration and secure login (JWT authentication, bcrypt password hashing)
- Quest creation --> convert tasks into quests with title, description, difficulty, category, and duration
- Quest management --> complete, pause, or skip quests
- Timer system --> countdown timer with start, pause, and resume functionality
- Streak tracking --> current streak, longest streak, and total XP
- Adaptive difficulty --> analyses recent performance and recommends appropriate difficulty
- Reflection prompts --> mood tracking (before/after), challenges faced, and adaptive supportive feedback
- Adaptive wellbeing banner —-> context-aware encouragement on the dashboard based on user activity
- Progress dashboard —-> bar chart of weekly activity, category breakdown, and active quest list
- Supportive skip system —-> "Not Today" option with confirmation message and reflection prompt
- Non-punitive design —-> no competition, supportive language throughout, streak breaks handled gently
- Quest filters —-> filter quests by status    

## Setup and Run Instructions

### Prerequisites

- Node.js (v18+)
- npm
- PostgreSQL installed and running

### Node.js and npm

This is the JS runtime for the backend, to install you must run the following

On Mac

bash
brew install node

On Windows

Download and install it from the website https://nodejs.org

### PostgreSQL

This is the database used to store app data, to install you must run the following

On Mac

brew install postgresql@16
brew services start postgresql@16

On Windows

Download and install it from the website https://www.postgresql.org/download/

### 1 Clone the repository

bash
git clone https://github.com/mekethy/focus-quest.git
cd focus-quest

### 2 Setup the PostgreSQL database


psql postgres

CREATE DATABASE focus_quest;
CREATE USER focusadmin WITH ENCRYPTED PASSWORD 'focusquest123';
GRANT ALL PRIVILEGES ON DATABASE focus_quest TO focusadmin;
ALTER DATABASE focus_quest OWNER TO focusadmin;
\q

### 3 Setup backend

cd server
npm install

### 3.1 Create a .env file in the server folder with the following contents

PORT=5001
DB_NAME=focus_quest
DB_USER=focusadmin
DB_PASSWORD=focusquest123
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=focusquest_super_secret_key_2025
CLIENT_URL=http://localhost:3001

### 3.2 Start the backened

npm run dev

should see 

✅ PostgreSQL connected successfully.
✅ Database synced. All tables created.
🚀 Server running on port 5001

### 4 Setup the front end

cd client
npm install
npm start

This should allow the app to open in your browser at http://localhost:3001

## What is not implemented yet

As of the submission date, the project has not implemented the cooperative aspect that was described in the design brief. It also does not have email verification or password reset functionality. It is also not optimised for small mobile screens. The xp system also does not do anything currently as it would be better use with cooperative aspects included.
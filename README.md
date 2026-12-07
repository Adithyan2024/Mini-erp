# Mini ERP (React + Node + MongoDB)

## Run
### Backend
cd server && cp .env.example .env   # edit values
npm install
npm run seed      # creates the superadmin from .env
npm run dev       # http://localhost:5000

### Frontend
cd client && npm install && npm run dev   # http://localhost:5173

## Rules implemented
- No signup. Only the superadmin can create employee logins (email + password).
- Superadmin: create employees, add details, view all details.
- Employee: login, view / edit / delete ONLY their own details (enforced in the API).

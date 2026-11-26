# ParkEasy - Parking Slot Booking (MERN)

Drivers find and reserve parking slots and see availability live (Socket.IO).
Roles: **driver**, **lot manager**, **admin**.

## Tech
Backend: express, mongoose, dotenv, bcrypt, jsonwebtoken, socket.io, cors
Frontend: react (Vite), react-router-dom, Fetch API, Context API, socket.io-client

## Setup
Requires Node.js and MongoDB running locally.

```bash
# backend
cd server
npm install
cp .env.example .env      # then edit the secrets
npm run seed              # demo data
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Environment variables (server/.env)
| Name | Meaning |
|---|---|
| PORT | Server port (5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret for access tokens (15 min) |
| JWT_REFRESH_SECRET | Secret for refresh tokens (7 days) |
| CLIENT_URL | Frontend URL for CORS |

`.env` is in `.gitignore` and must never be committed.

## Demo logins (password `123456`)
admin@park.com, manager@park.com, driver@park.com

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| POST | /api/auth/refresh | public (needs refresh token) |
| POST | /api/auth/logout | logged in |
| GET | /api/lots | logged in |
| POST | /api/lots | manager, admin |
| POST | /api/lots/:id/slots | manager, admin |
| GET | /api/lots/:id/slots?start=&end= | logged in (free/booked for the window) |
| POST | /api/reservations | driver |
| GET | /api/reservations/my | logged in |
| PATCH | /api/reservations/:id/cancel | owner |
| PATCH | /api/reservations/:id/exit | owner (calculates fee) |
| GET | /api/reports/revenue | manager, admin |
| GET | /api/reports/occupancy | manager, admin |

Import `postman/ParkEasy.postman_collection.json` into Postman. Login first, then paste the access token into the `token` variable.

## Database schema
- **User** (name, email unique, password hash, role, refreshToken)
- **Lot** (name, address, hourlyRate, manager -> User)
- **Slot** (slotNumber, lot -> Lot) - indexed on `lot`
- **Reservation** (user -> User, slot -> Slot [indexed], lot -> Lot, startTime, endTime, status, fee)

## Key logic
- **Overlap prevention:** a booking clashes if `existing.startTime < new.endTime` AND `existing.endTime > new.startTime`.
- **Fee:** `ceil(hours parked) x lot.hourlyRate` (minimum 1 hour), calculated on exit.
- **Aggregation:** revenue per lot and live occupancy per lot (`$match`, `$group`, `$lookup`, `$project`).
- **Real time:** server emits `slotUpdated` after booking, cancel, exit or new slot; the Slots page re-fetches.
- **Auth:** bcrypt hashing, JWT access + refresh tokens, `protect` and `allowRoles` middleware.

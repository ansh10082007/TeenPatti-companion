# Patti Points

An offline Teen Patti companion for physical-card games. It tracks **fictional points only**; cards are dealt and compared in person.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` if you need custom ports/origins.
2. Run `npm install` in the repository root, then `npm run install:all`.
3. Run `npm run dev`, then open `http://localhost:5173`.

The included server uses an in-memory room store for a frictionless local demo. Its game calculations and session authorization are server-side. For production persistence, replace `backend/src/services/roomService.js`'s Map with the provided MongoDB/Mongoose persistence layer shape and set `MONGODB_URI`.

## Rules implemented

- Every active player pays boot; a round cannot start when someone cannot afford it.
- Blind: bet from `currentStake` to `2 × currentStake`; the submitted bet becomes the stake.
- Seen: bet from `2 × currentStake` to `4 × currentStake`; half the submitted bet becomes the stake.
- Pack removes a player from turn order; final active player automatically receives the pot.
- Host may pause/resume or record the physical winner. Host remains a normal participant.

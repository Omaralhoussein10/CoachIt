# CoachIt Backend — Setup & API Reference

## 📁 Folder Structure

```
coachit-backend/
├── server.js              # Entry point — all routes wired here
├── db.js                  # MySQL connection pool
├── package.json
├── .env.example           # Copy to .env and fill in your values
├── middleware/
│   └── auth.js            # JWT authenticate, requireCoach, requireClient
└── routes/
    ├── auth.js            # Login, register, /me, profile update, password change
    ├── clients.js         # Coach: list/view/disable/restore/delete clients, reset passwords
    ├── planRequests.js    # Client submits request; coach approves/declines
    ├── workoutPlans.js    # Coach creates/updates plans; client views own
    ├── dietPlans.js       # Coach creates/updates diet plans; client views own
    ├── messages.js        # Two-way messaging between coach and clients
    ├── exercises.js       # Coach's exercise library (CRUD)
    ├── foods.js           # Coach's food library (CRUD)
    ├── progress.js        # Client logs weight/body fat; coach views logs
    ├── account.js         # Delete request, pause/resume membership, data export
    └── clientProfile.js   # Client updates their own fitness profile
```

## 🚀 Quick Start

### 1. Install dependencies
```bash
cd coachit-backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your MySQL credentials and a strong JWT_SECRET
```

### 3. Import the database
```bash
mysql -u root -p coachit < ../coachit.sql
```

### 4. Set real password hashes (the SQL has placeholder hashes)
Run this in MySQL to set password `coach123` for the coach and `client123` for all clients:
```sql
-- Coach password: coach123
UPDATE users SET password_hash='$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' WHERE id=1;

-- Or hash fresh passwords using Node:
-- node -e "const b=require('bcryptjs'); b.hash('coach123',10).then(h=>console.log(h))"
```

### 5. Start the server
```bash
npm run dev    # with nodemon (hot reload)
npm start      # production
```

Server runs on **http://localhost:5000**

---

## 🔌 Frontend Integration

### 1. Copy updated contexts
Copy these two files from this folder into your React app:
- `AuthContext.jsx` → `src/context/AuthContext.jsx`
- `MessagesContext.jsx` → `src/context/MessagesContext.jsx`

### 2. Set the API URL
In your React app's root `.env` (or `.env.local`):
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Update Login.jsx
```jsx
import { useAuth } from '../../context/AuthContext';

const { login } = useAuth();

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const user = await login(email, password);
    navigate(user.role === 'coach' ? '/coach/clients' : '/client/plans');
  } catch (err) {
    setError(err.message);
  }
};
```

### 4. Update Register.jsx
```jsx
const { register } = useAuth();
const user = await register(firstName, lastName, email, password);
navigate('/client/request-plan');
```

### 5. Use `authFetch` for all API calls
```jsx
const { authFetch } = useAuth();

// Example: load exercises in ExerciseLibrary.jsx
useEffect(() => {
  authFetch('/exercises').then(setExercises).catch(console.error);
}, []);

// Example: add exercise
const handleSave = async () => {
  await authFetch('/exercises', {
    method: 'POST',
    body: JSON.stringify({ name: form.name, muscleGroup: form.muscle, ... }),
  });
};
```

---

## 📡 API Endpoints

### Auth  `/api/auth`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/login` | — | Login → `{ token, user }` |
| POST | `/register` | — | Register client → `{ token, user }` |
| GET | `/me` | ✅ | Refresh current user info |
| PUT | `/profile` | ✅ | Update own name/phone/bio |
| PUT | `/password` | ✅ | Change own password `{ currentPassword, newPassword }` |

### Clients (Coach only)  `/api/clients`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | All active clients |
| GET | `/disabled` | Disabled accounts |
| GET | `/:id` | Single client with plan summary |
| PUT | `/:id/disable` | Disable account `{ reason }` |
| PUT | `/:id/restore` | Restore account |
| DELETE | `/:id` | Permanently delete |
| PUT | `/:id/password` | Reset client password `{ newPassword }` |
| PUT | `/:id/progress` | Update progress % `{ progress }` |

### Plan Requests  `/api/plan-requests`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Client | Submit request |
| GET | `/` | Coach | All requests (query: `?status=pending`) |
| GET | `/mine` | Client | Own requests |
| PUT | `/:id/approve` | Coach | Approve `{ coachMessage }` |
| PUT | `/:id/decline` | Coach | Decline `{ coachMessage }` |

### Workout Plans  `/api/workout-plans`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Coach | Create plan with days+exercises |
| GET | `/client/:clientId` | Coach | Client's workout plans |
| GET | `/mine` | Client | Own workout plans |
| PUT | `/:id` | Coach | Update plan |
| DELETE | `/:id` | Coach | Delete plan |

**Workout Plan Body:**
```json
{
  "clientId": 2,
  "name": "Hypertrophy Phase 1",
  "startDate": "2026-02-01",
  "endDate": "2026-03-01",
  "coachNote": "Focus on mind-muscle connection.",
  "days": [
    {
      "day": "Monday",
      "label": "CHEST & TRICEPS",
      "exercises": [
        { "name": "Barbell Bench Press", "sets": 4, "reps": "8-10", "rest": "90s", "youtube": "https://...", "notes": "Keep scapulae retracted", "exerciseId": 1 }
      ]
    }
  ]
}
```

### Diet Plans  `/api/diet-plans`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Coach | Create diet plan with meals+foods |
| GET | `/client/:clientId` | Coach | Client's diet plans |
| GET | `/mine` | Client | Own diet plans |
| PUT | `/:id` | Coach | Update plan |
| DELETE | `/:id` | Coach | Delete plan |

**Diet Plan Body:**
```json
{
  "clientId": 2,
  "name": "Lean Bulk Protocol",
  "startDate": "2026-02-01",
  "endDate": "2026-03-01",
  "calories": 3200,
  "proteinG": 180,
  "carbsG": 320,
  "fatG": 80,
  "coachNote": "Aim for 3200kcal/day.",
  "meals": [
    {
      "label": "Breakfast",
      "time": "07:00",
      "items": [
        { "name": "Oats", "amount": "100g", "protein": 13, "carbs": 62, "fat": 6, "foodId": 4 }
      ]
    }
  ]
}
```

### Messages  `/api/messages`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/conversations` | Coach | Sidebar: all client conversations |
| GET | `/:otherUserId` | ✅ | Full thread (marks messages read) |
| POST | `/:receiverId` | ✅ | Send message `{ text }` |
| GET | `/unread/count` | ✅ | Unread message count |

### Exercises  `/api/exercises`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Coach | All exercises (query: `?muscle=Chest&level=intermediate&q=bench`) |
| POST | `/` | Coach | Add exercise |
| PUT | `/:id` | Coach | Edit exercise |
| DELETE | `/:id` | Coach | Delete exercise |

### Foods  `/api/foods`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Coach | All foods (query: `?category=Protein&q=chicken`) |
| POST | `/` | Coach | Add food |
| PUT | `/:id` | Coach | Edit food |
| DELETE | `/:id` | Coach | Delete food |

### Progress  `/api/progress`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Client | Log entry `{ weightKg, bodyFatPct, notes }` |
| GET | `/mine` | Client | Own logs |
| GET | `/client/:clientId` | Coach | Client's logs |
| DELETE | `/:id` | Client | Delete own log |

### Account  `/api/account`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/delete-request` | ✅ | Request account deletion |
| GET | `/delete-request` | ✅ | Check deletion request status |
| POST | `/pause` | Client | Pause membership `{ reason }` |
| POST | `/resume` | Client | Resume membership |
| POST | `/export` | ✅ | Request data export |

### Client Profile  `/api/client-profile`
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Client | Get own fitness profile |
| PUT | `/` | Client | Update `{ age, weightKg, heightCm, gender, level, goal, bio, firstName, lastName, phone }` |

---

## 🔑 Token Format

All protected routes require:
```
Authorization: Bearer <token>
```

Token payload: `{ id, email, role }` — role is `"coach"` or `"client"`.

---

## ⚠️ Notes

- All timestamps are stored in UTC (`timezone: '+00:00'`)
- The SQL has `$2b$10$PLACEHOLDER_HASH` — you must replace these with real bcrypt hashes before testing login
- The `coach_client_assignments` table exists but the app currently has one coach managing all clients — the coach_id on plans handles the relationship
- Messages between coach and client use their `users.id` values directly
- For the client messages page, the coach's user ID must be known — expose it via `GET /api/auth/me` or hardcode from your seed data (coach id = 1)

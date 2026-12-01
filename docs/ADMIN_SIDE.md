# Learnova – Admin Side (how it works)

## 1. Three roles

| Role | How the account is created | What they can do |
|---|---|---|
| **Student** | Signup form (default) | Browse, buy / enrol, watch, review |
| **Instructor** | Signup form → **admin approves** | Create courses, upload lectures, submit courses for review, see own sales & students |
| **Admin** | **Only** with `npm run create-admin` on the server (never from the website) | Approve instructors, approve / take down courses, block / unblock users, reply to support messages |

Create the admin once (from the `server` folder):

```
npm run create-admin -- --email rvt151229@gmail.com --name "Learnova Admin" --password "YourStrongPass123"
```

If the email already belongs to a user, that user is upgraded to admin.

## 2. Flows

### a) Instructor verification
1. User signs up with role **Instructor** and must write *what they will teach / experience* (20–500 chars) and may add a LinkedIn/portfolio link.
2. Account is saved with `instructorStatus = "pending"`. Admin gets an email notice.
3. User verifies email and logs in → instructor dashboard shows **"under review"** (cannot create courses: server middleware `isInstructor` allows only `approved`).
4. Admin → *Instructor requests* → **Approve** or **Reject (reason required, min 10 chars)**.
5. User gets an email. Rejected users see the reason and can **apply again**.

Old instructor accounts (before this feature) have no status and are treated as **approved**, so nothing breaks.

### b) Course review (no course goes live without the admin)
`draft → (instructor: Submit for review) → pending → (admin) approved = live`  or `→ rejected`

* Instructor clicks **Submit for review** (same checks as before: ≥1 lecture, every lecture has a video, level selected).
* Admin opens the course, **watches the lectures**, checks the checklist, then **Approve & publish** or **Reject (reason)**.
* Admin can also **Take down** a live course (reason required). Students who already enrolled keep access.
* Instructor sees the status + admin note on the course page and can fix and **Resubmit**.
* Old published courses were automatically marked **approved** at server start.

### c) Blocking users (strict rules – admin cannot block without cause)
* Admin must choose one **listed reason**: spam/fake account, abusive behaviour, payment fraud, illegal/copyrighted content, repeated violations **and** write evidence (min 10 chars).
* Admins cannot be blocked, and an admin cannot block themself.
* Blocked user is logged out immediately (checked on every request), cannot log in, and receives an email with the reason and the support email to appeal.
* Blocking an instructor unpublishes their live courses (enrolled students keep access). After unblock, courses must be submitted for review again.
* Every block / unblock is written to the **admin activity log**.

### d) Support inbox
* Contact page messages are saved as tickets (`LRN-XXXXXX`) and emailed to the website inbox.
* Admin → *Support inbox* → reads the ticket → **Send reply** (emailed to the user from the website email) → **Close ticket**.
* Status: `new → replied → resolved (closed)`; a closed ticket can be reopened.

### e) Overview
Students, approved instructors, live courses, revenue, items waiting (instructor requests, course reviews, new messages), blocked accounts, and the **recent admin activity log**.

## 3. Accountability (why the admin cannot misuse power silently)
* Every reject / take-down / block needs a written reason, which is **emailed to the affected user**.
* Every admin action is saved in the `adminlogs` collection (who, what, to whom, why, when) and shown on the Overview.

## 4. Database changes

**users** (new fields)
* `role`: now `student | instructor | admin`
* `instructorStatus`: `pending | approved | rejected` (missing = approved for old accounts)
* `instructorApplication`: `{ expertise, portfolioUrl, submittedAt }`
* `instructorReviewNote`: admin's reason when rejected
* `isBlocked` + `block: { reason, note, at, by }`

**courses** (new fields)
* `reviewStatus`: `draft | pending | approved | rejected`
* `reviewNote`, `submittedAt`, `reviewedAt`, `reviewedBy`

**contactmessages** (new fields)
* `status`: `new | replied | resolved`
* `reply: { message, at, by }`

**adminlogs** (new collection)
* `admin, action, targetType, targetId, targetLabel, note, createdAt`

## 5. Security
* All admin APIs: `/api/v1/admin/*` → `isAuthenticated` + `isAdmin` (checked on the server, so it cannot be faked from the browser).
* `isAuthenticated` loads the user on every request → blocked users are stopped instantly.
* Instructor APIs require an **approved** instructor (`isInstructor`).
* Admin accounts can only be created on the server with `npm run create-admin`.

## 6. Admin API list
| Method | Route | Purpose |
|---|---|---|
| GET | `/admin/overview` | numbers, pending counts, activity log |
| GET | `/admin/instructors?status=` | instructor requests |
| PATCH | `/admin/instructors/:userId/review` | `{ decision: approve/reject, note }` |
| GET | `/admin/courses?status=` | course review queue |
| GET | `/admin/courses/:courseId` | course with all lecture videos |
| PATCH | `/admin/courses/:courseId/review` | approve / reject / take down |
| GET | `/admin/users?search=&role=&status=&page=` | user list |
| PATCH | `/admin/users/:userId/block` | `{ reason, note }` |
| PATCH | `/admin/users/:userId/unblock` | `{ note }` |
| GET | `/admin/messages?status=&page=` | support tickets |
| POST | `/admin/messages/:messageId/reply` | `{ reply }` (emailed) |
| PATCH | `/admin/messages/:messageId/status` | close / reopen |

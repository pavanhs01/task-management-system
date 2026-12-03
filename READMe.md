<<<<<<< HEAD
# Task Manager | Organize, Manage & Track Tasks

> **Plan Better. Manage Tasks. Get Things Done.**

Task Manager is a responsive, interactive analytics dashboard for tracking daily task management with clean handoffs, client deadlines, completion status, and private per-user data isolation. It is built as a React, Vite, and Tailwind CSS application with interactive Recharts visualizations.

The dashboard starts with zero records for every new account. All charts, KPI cards, reminders, and tables are populated only from tasks entered by the logged-in user.

## Project Goals

- Help users track daily tasks cleanly and avoid mistakes.
- Keep every user's task records isolated from other users.
- Provide live analytics from real user-entered task data only.
- Track client deadlines with date and time.
- Show whether tasks are Completed, Pending, Due soon, or Overdue.
- Trigger email reminders for pending tasks before deadlines.
- Provide a modern responsive dashboard with light and dark mode.

## Main Features

- Account sign-up and login.
- Per-user data isolation using user-scoped localStorage keys.
- Empty dashboard by default for every new account.
- Task creation modal with real-time user input.
- KPI summary cards with trend indicators and sparklines.
- Area, line, bar, and donut charts with custom hover tooltips.
- Sortable and filterable task ledger table.
- Date range filters: 7 days, 30 days, 90 days, and custom range.
- Workstream, task status, priority, completion, and search filters.
- Deadline date and time tracking.
- Completed / Pending / Due soon / Overdue task states.
- Manual and automatic email reminder triggers.
- Reminder log modal with resend and clear actions.
- Dark mode toggle with persisted preference.
- Fully responsive layout for desktop, tablet, and mobile.

## Technology Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Recharts
- clsx
- tailwind-merge

## Application Entry Point

The main app implementation lives in:

```txt
src/App.tsx
```

The React root is mounted from:

```txt
src/main.tsx
```

Global Tailwind styles are in:

```txt
src/index.css
```

## Data Model

Each task record includes:

- Task ID
- Task date
- Task title
- Owner
- Workstream
- Priority
- Task quality status
- Cycle time in minutes
- Checks passed
- Checks total
- Computed integrity percentage
- Touch count
- Deadline date and time
- Completed flag
- Completed timestamp
- Reminder enabled flag
- Reminder trigger window
- Reminder email
- Reminder sent flag
- Reminder sent timestamp

## User Data Isolation

The app is intentionally data-isolated. After login, the dashboard only reads and writes task data for the active user.

User accounts are stored under:

```txt
clarity.users.v1
```

The current session is stored under:

```txt
clarity.session.v1
```

Tasks are stored per user under:

```txt
clarity.tasks.v1.<userId>
```

Reminder logs are stored per user under:

```txt
clarity.reminders.v1.<userId>
```

Because each user's records are stored under a unique user ID, records from Person 1 are not shown to Person 2, and vice versa.

## Important Security Note

This project uses localStorage-based demo authentication. Passwords are hashed with a simple client-side hash for demonstration purposes only.

For a production deployment, replace localStorage authentication with a secure backend authentication provider such as Supabase Auth, Firebase Auth, Clerk, Auth0, or a custom server-side auth system. Production reminders should also be sent by a backend email service rather than a browser mailto trigger.

## Zero Seed Data

The dashboard does not generate fake task records. Every new account starts with:

```txt
[]
```

Charts, KPIs, deadline panels, reminder logs, and tables remain empty until the logged-in user enters tasks manually.

## Deadline Tracking

Every task has a required deadline with both date and time.

Task deadline state is computed live:

- Completed: task is marked complete by the user.
- Pending: task is not complete and deadline is more than 24 hours away.
- Due soon: task is not complete and deadline is within the next 24 hours.
- Overdue: task is not complete and deadline has passed.

The dashboard refreshes deadline time-left calculations every 30 seconds.

## Email Reminder Behavior

The default reminder recipient is:

```txt
pin.business2025@gmail.com
```

For each task, the user can enable or disable reminders and choose when the reminder should trigger:

- 5 minutes before deadline
- 15 minutes before deadline
- 30 minutes before deadline
- 1 hour before deadline
- 3 hours before deadline
- 1 day before deadline
- 2 days before deadline

When a pending task reaches its reminder trigger time, the app opens a pre-composed email using `mailto:`. The email includes:

- Task title
- Owner
- Workstream
- Priority
- Quality status
- Deadline
- Time remaining
- Task ID

Manual reminders can also be sent using the "send reminder" action in the task table or Upcoming deadlines panel.

## Reminder Limitations

The current implementation uses the browser's `mailto:` behavior. This opens the user's default email client with a pre-filled message. It does not silently send email in the background.

To send automatic email without user interaction, integrate a backend service such as:

- SendGrid
- Resend
- Postmark
- AWS SES
- Firebase Cloud Functions with an email provider
- Supabase Edge Functions with an email provider

## Dashboard Sections

### Header

- Brand identity
- Private account indicator
- Log task button
- Reminder bell with pending reminder count
- Dark mode toggle
- User menu with logout and clear-user-data actions

### Filters

- Date range
- Custom date range
- Workstream
- Quality status
- Priority
- Completion/deadline state
- Search by task, owner, or ID

### KPI Cards

- On-time completion
- Overdue tasks
- First-try rate
- Average cycle time

### Upcoming Deadlines

Shows the next pending tasks sorted by deadline, with quick actions to:

- Mark task as complete
- Send reminder email
- Open reminder log

### Charts

- Completion velocity area chart
- Workstream integrity donut chart
- Throughput by category bar chart
- Daily error surface line chart

### Integrity Ledger

The ledger is a sortable and filterable table containing all filtered tasks for the logged-in user.

It includes:

- Completion checkbox
- Title and task ID
- Owner
- Workstream
- Priority
- Quality status
- Completion state
- Deadline
- Time left or overdue amount
- Cycle time
- Integrity score
- Reminder action
- Delete action

## Running The Project

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```txt
.
├── index.html
├── package.json
├── src
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── utils
│       └── cn.ts
└── READMe.md
```

## Key Implementation Details

- `App` manages global theme and authentication routing.
- `AuthScreen` handles account creation and login.
- `Dashboard` loads only the active user's task and reminder data.
- `AddTaskModal` captures real task data, deadline, completion, and reminder settings.
- `DeadlineStrip` displays upcoming pending tasks.
- `ReminderLogModal` shows reminder history.
- `KpiCard` renders animated KPI summaries with sparklines.
- `CustomTooltip` provides unified chart tooltip styling.

## Responsive Design

The layout uses responsive Tailwind classes and a 12-column dashboard grid. Cards and charts stack cleanly on small screens, and the ledger scrolls horizontally when needed.

## Dark Mode

Dark mode is controlled by a toggle in the header and persisted using:

```txt
clarity-dark
```

If no preference is saved, the app falls back to the system color scheme.

## Data Reset

The user menu includes "Clear all my tasks". This deletes only the current user's task records and does not affect other accounts.

## Production Recommendations

Before using this app in production, consider adding:

- Real backend authentication.
- Server-side database with row-level security.
- Backend email reminders with scheduled jobs.
- Export/import options.
- Audit logs.
- Task editing support.
- Team and organization permissions.
- Encrypted storage for sensitive task information.

## Current Status

The app is fully functional as a local-first prototype with isolated user accounts, real user-entered data, live analytics, deadline tracking, and reminder email triggers.
=======
# task-management-system# task-management-system
>>>>>>> 8c56284a1f930d4962543b8e9f6abaada9f050a4

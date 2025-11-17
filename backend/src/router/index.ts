import { router } from '../trpc/trpc.js';
import { authRouter } from './auth.js';
import { childrenRouter } from './children.js';
import { staffRouter } from './staff.js';
import { attendanceRouter } from './attendance.js';
import { reportsRouter } from './reports.js';
import { calendarRouter } from './calendar.js';
import { messagesRouter } from './messages.js';
import { notificationsRouter } from './notifications.js';
import { branchesRouter } from './branches.js';
import { classesRouter } from './classes.js';
import { medicalRouter } from './medical.js';
import { accountingRouter } from './accounting.js';

export const appRouter = router({
  auth: authRouter,
  children: childrenRouter,
  staff: staffRouter,
  attendance: attendanceRouter,
  reports: reportsRouter,
  calendar: calendarRouter,
  messages: messagesRouter,
  notifications: notificationsRouter,
  branches: branchesRouter,
  classes: classesRouter,
  medical: medicalRouter,
  accounting: accountingRouter,
});

export type AppRouter = typeof appRouter;


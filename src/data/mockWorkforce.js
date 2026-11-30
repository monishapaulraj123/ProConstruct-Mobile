/**
 * STAGE 1 UI MOCK DATA ONLY — Workforce, Attendance & Tasks
 * Separated from API services; used strictly for Stage 1 visual prototyping.
 */

export const MOCK_SUPERVISOR_ATTENDANCE_SUMMARY = {
  totalAssigned: 22,
  presentToday: 19,
  onSiteNow: 17,
  checkedOut: 2,
  absentCount: 3,
  lateCheckIns: 2,
  pendingCorrections: 2,
};

export const MOCK_SITE_CREW = [
  {
    id: 'mock-emp-1',
    code: 'EMP-101',
    name: 'Deepak Kumar',
    trade: 'Senior Mason',
    checkInTime: '08:26 AM',
    status: 'On Site',
    currentTask: 'First floor bedroom wall plastering',
  },
  {
    id: 'mock-emp-2',
    code: 'EMP-104',
    name: 'Santhosh Nair',
    trade: 'Flooring Specialist',
    checkInTime: '08:31 AM',
    status: 'On Site',
    currentTask: 'Ground floor bathroom waterproofing',
  },
  {
    id: 'mock-emp-3',
    code: 'EMP-108',
    name: 'Murugan S.',
    trade: 'Lead Electrician',
    checkInTime: '08:49 AM',
    status: 'Late',
    currentTask: 'Concealed conduit routing — West wing',
  },
  {
    id: 'mock-emp-4',
    code: 'EMP-112',
    name: 'Vignesh R.',
    trade: 'Plumbing Technician',
    checkInTime: '—',
    status: 'Absent',
    currentTask: 'Scheduled: Utility shaft riser line',
  },
];

export const MOCK_WORKER_TODAY = {
  siteName: 'Green Valley Villa Site',
  siteCode: 'SITE-101',
  shiftTiming: '08:30 AM - 05:30 PM',
  attendanceStatus: 'Checked In',
  checkInTime: '08:26 AM',
  hoursLoggedLabel: '6h 40m',
  attendanceThisMonth: '21 / 23 Days',
  supervisorName: 'Arun Prakash',
};

export const MOCK_WORKER_TASKS = [
  {
    id: 'mock-task-1',
    title: 'First Floor Master Bedroom Plastering',
    zone: 'Level 1 · North Zone',
    dueTime: '01:00 PM',
    priority: 'High',
    progress: 80,
    status: 'In Progress',
  },
  {
    id: 'mock-task-2',
    title: 'Window Sill Leveling & Drip Mould',
    zone: 'Level 1 · East Elevation',
    dueTime: '04:30 PM',
    priority: 'Medium',
    progress: 35,
    status: 'In Progress',
  },
  {
    id: 'mock-task-3',
    title: 'Ground Floor Staircase Curing Check',
    zone: 'Ground · Central Core',
    dueTime: '10:30 AM',
    priority: 'Standard',
    progress: 100,
    status: 'Completed',
  },
];

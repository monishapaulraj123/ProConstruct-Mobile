/**
 * STAGE 1 UI MOCK DATA ONLY — Notifications, Site Activity & Client Visibility Data
 * Separated from API services; used strictly for Stage 1 visual prototyping.
 */

export const MOCK_NOTIFICATIONS = {
  ADMIN: [
    {
      id: 'notif-a1',
      title: 'Material Requisition Pending Approval',
      message: 'SITE-101 requested 120 bags of OPC 53 Cement for first-floor plastering.',
      time: '18 mins ago',
      category: 'Materials',
      unread: true,
    },
    {
      id: 'notif-a2',
      title: 'Milestone Reached — Avinashi Retail Arcade',
      message: 'Overall project progress updated to 92%. Final snag inspection scheduled.',
      time: '2 hours ago',
      category: 'Projects',
      unread: true,
    },
    {
      id: 'notif-a3',
      title: 'Attendance Correction Submitted',
      message: '2 evening checkout adjustment requests awaiting supervisor/admin review.',
      time: 'Yesterday',
      category: 'Workforce',
      unread: false,
    },
  ],
  SUPERVISOR: [
    {
      id: 'notif-s1',
      title: 'M-Sand Delivery Dispatched',
      message: '12 Units of M-Sand Plastering Grade expected at SITE-101 by 03:30 PM.',
      time: '25 mins ago',
      category: 'Materials',
      unread: true,
    },
    {
      id: 'notif-s2',
      title: '1 Worker Absent Today',
      message: 'Vignesh R. (Plumbing Technician) has not checked in for the 08:30 AM shift.',
      time: '1 hour ago',
      category: 'Attendance',
      unread: true,
    },
    {
      id: 'notif-s3',
      title: 'Quality Checklist Reminder',
      message: 'Log curing inspection notes for Ground Floor Staircase before 05:00 PM.',
      time: '3 hours ago',
      category: 'Site Ops',
      unread: false,
    },
  ],
  WORKER: [
    {
      id: 'notif-w1',
      title: 'Morning Shift Check-In Recorded',
      message: 'Checked in at Green Valley Villa Site (SITE-101) at 08:26 AM.',
      time: '6 hours ago',
      category: 'Attendance',
      unread: true,
    },
    {
      id: 'notif-w2',
      title: 'Safety Briefing Note',
      message: 'Scaffolding safety harness required for all East Elevation exterior plastering.',
      time: 'Yesterday',
      category: 'Safety',
      unread: false,
    },
  ],
  CLIENT: [
    {
      id: 'notif-c1',
      title: 'Weekly Construction Progress Posted',
      message: 'Green Valley Luxury Villa reached 68% overall completion.',
      time: '1 hour ago',
      category: 'Progress',
      unread: true,
    },
    {
      id: 'notif-c2',
      title: 'Stage 4 Payment Milestone Verified',
      message: 'Receipt RCP-2026-118 has been added to your project documents.',
      time: '2 days ago',
      category: 'Documents',
      unread: false,
    },
  ],
};

export const MOCK_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    title: 'Internal wall plastering — Level 1',
    subtitle: 'Green Valley Luxury Villa · Arun Prakash',
    time: 'Today, 11:40 AM',
    status: 'In Progress',
    iconName: 'construct-outline',
  },
  {
    id: 'act-2',
    title: 'Waterproofing batch approved for site issue',
    subtitle: 'SITE-101 Material Store · 6 Drums',
    time: 'Today, 10:15 AM',
    status: 'Approved',
    iconName: 'cube-outline',
  },
  {
    id: 'act-3',
    title: '3rd Floor rebar inspection passed',
    subtitle: 'Grand Horizon Commercial Hub · Karthik Rajan',
    time: 'Yesterday, 04:50 PM',
    status: 'Verified',
    iconName: 'checkmark-circle-outline',
  },
  {
    id: 'act-4',
    title: 'Snag walk-through completed with client',
    subtitle: 'Avinashi Retail Arcade · 92% Complete',
    time: '25 Nov 2026',
    status: 'Near Completion',
    iconName: 'clipboard-outline',
  },
];

export const MOCK_WORKER_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'PPE & Scaffolding Inspection at 02:00 PM',
    detail: 'Ensure helmets, reflective vests, and safety harnesses are worn on Level 1.',
    postedBy: 'Arun Prakash · Site Supervisor',
    time: 'Today · 09:00 AM',
    priority: 'Important',
  },
  {
    id: 'ann-2',
    title: 'Cement Unloading Bay Shift',
    detail: 'East gate driveway reserved from 03:00 PM to 04:15 PM for material truck access.',
    postedBy: 'Site Logistics',
    time: 'Today · 08:15 AM',
    priority: 'Info',
  },
];

export const MOCK_CLIENT_DASHBOARD = {
  projectId: 'mock-prj-1',
  projectCode: 'PRJ-2026-01',
  projectName: 'Green Valley Luxury Villa',
  location: 'Kottivakkam, ECR Road, Chennai',
  supervisorName: 'Arun Prakash',
  supervisorPhone: '+91 98400 11223',
  overallProgress: 68,
  currentStageName: 'Brickwork & Plastering',
  stageIndex: 3, // 0-indexed into stages array below
  expectedHandover: '2026-12-20',
  stages: [
    { key: 'excavation', label: 'Foundation', status: 'Completed' },
    { key: 'structure', label: 'Structure', status: 'Completed' },
    { key: 'masonry', label: 'Masonry', status: 'Completed' },
    { key: 'plastering', label: 'Plastering & MEP', status: 'In Progress' },
    { key: 'finishing', label: 'Finishing', status: 'Pending' },
    { key: 'handover', label: 'Handover', status: 'Pending' },
  ],
  paymentSummary: {
    totalContractValue: 9500000,
    totalPaid: 6175000,
    nextMilestoneLabel: 'Flooring & Joinery Stage',
    nextMilestoneAmount: 1425000,
    nextDueDate: '2026-12-10',
    paymentStatus: 'On Track',
  },
  documentsSummary: [
    {
      id: 'doc-1',
      title: 'Approved Villa Floor Plan (Rev 3)',
      category: 'Architectural Plan',
      reference: 'DOC-FP-2026-03',
      updatedDate: '2026-11-12',
      status: 'Verified',
    },
    {
      id: 'doc-2',
      title: 'Stage 4 Milestone Payment Receipt',
      category: 'Payment Receipt',
      reference: 'RCP-2026-118',
      updatedDate: '2026-11-25',
      status: 'Approved',
    },
    {
      id: 'doc-3',
      title: 'Structural Concrete Cube Test Report',
      category: 'Quality Certificate',
      reference: 'QC-LAB-094',
      updatedDate: '2026-11-18',
      status: 'Verified',
    },
  ],
  recentUpdates: [
    {
      id: 'cup-1',
      title: 'First-floor internal wall plastering 75% complete',
      note: 'Electrical concealed conduits and switch boxes fixed prior to smooth coat.',
      date: '2026-11-27',
      stage: 'Plastering & MEP',
    },
    {
      id: 'cup-2',
      title: 'Bathroom waterproofing & flood test cleared',
      note: '48-hour ponding check passed with zero seepage across all wet areas.',
      date: '2026-11-23',
      stage: 'Plastering & MEP',
    },
    {
      id: 'cup-3',
      title: 'Exterior window frames delivered to site',
      note: 'UPVC double-glazed frames inspected and stored for post-plastering fit.',
      date: '2026-11-19',
      stage: 'Materials',
    },
  ],
};

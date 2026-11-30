import AdminDashboardScreen from '../screens/dashboards/AdminDashboardScreen';
import SupervisorDashboardScreen from '../screens/dashboards/SupervisorDashboardScreen';
import WorkerDashboardScreen from '../screens/dashboards/WorkerDashboardScreen';
import ClientDashboardScreen from '../screens/dashboards/ClientDashboardScreen';
import ProjectsListScreen from '../screens/projects/ProjectsListScreen';
import ModulePlaceholderScreen from '../screens/common/ModulePlaceholderScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { SUPPORTED_ROLES } from '../utils/roleUtils';

/**
 * Role-Aware Bottom Tab Navigation Configuration (Max 5 tabs per role)
 * Driven centrally so RoleTabNavigator stays clean and reusable.
 */
export const ROLE_TAB_CONFIG = {
  [SUPPORTED_ROLES.ADMIN]: [
    {
      name: 'Home',
      label: 'Home',
      icon: 'grid-outline',
      activeIcon: 'grid',
      component: AdminDashboardScreen,
    },
    {
      name: 'Projects',
      label: 'Projects',
      icon: 'business-outline',
      activeIcon: 'business',
      component: ProjectsListScreen,
    },
    {
      name: 'Workforce',
      label: 'Workforce',
      icon: 'people-outline',
      activeIcon: 'people',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Workforce & Attendance',
        subtitle: 'Admin Workforce Management',
        iconName: 'people-outline',
        description:
          'Manage employees, site assignments, daily attendance logs, and correction approvals.',
        plannedFeatures: [
          'Employee directory and trade categorization',
          'Site-wise daily attendance monitoring',
          'Worker assignment and shift scheduling',
          'Attendance correction approval queue',
        ],
        endpointHint: 'Stage 2 API: /api/employees & /api/attendance',
      },
    },
    {
      name: 'Inventory',
      label: 'Inventory',
      icon: 'cube-outline',
      activeIcon: 'cube',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Materials & Inventory',
        subtitle: 'Admin Procurement & Stock Control',
        iconName: 'cube-outline',
        description:
          'Track warehouse stock levels, site material allocations, RFQs, and purchase orders.',
        plannedFeatures: [
          'Stock health & low-stock reorder thresholds',
          'Material allocations to active project sites',
          'Supplier RFQs and Purchase Order tracking',
          'Stock-in / stock-out movement ledger',
        ],
        endpointHint: 'Stage 2 API: /api/inventory & /api/materials',
      },
    },
    {
      name: 'Profile',
      label: 'Profile',
      icon: 'person-circle-outline',
      activeIcon: 'person-circle',
      component: ProfileScreen,
    },
  ],

  [SUPPORTED_ROLES.SUPERVISOR]: [
    {
      name: 'Home',
      label: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      component: SupervisorDashboardScreen,
    },
    {
      name: 'Site',
      label: 'Site',
      icon: 'construct-outline',
      activeIcon: 'construct',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Site Operations',
        subtitle: 'Supervisor Site Management',
        iconName: 'construct-outline',
        description:
          'Monitor assigned site milestones, daily progress logs, inspections, and safety checklists.',
        plannedFeatures: [
          'Stage-wise construction progress updates',
          'Daily site photo and activity logging',
          'Quality inspection & rework checklists',
          'Assigned project specifications overview',
        ],
        endpointHint: 'Stage 2 API: /api/projects & /api/attendance/sites',
      },
    },
    {
      name: 'Attendance',
      label: 'Attendance',
      icon: 'calendar-outline',
      activeIcon: 'calendar',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Site Attendance',
        subtitle: 'Supervisor Crew Check-In & Review',
        iconName: 'calendar-outline',
        description:
          'Review daily worker attendance on your assigned site and process correction requests.',
        plannedFeatures: [
          'Live site crew check-in / check-out status',
          'Supervisor personal GPS check-in',
          'Approve or review worker correction requests',
          'Site attendance history filter by date',
        ],
        endpointHint: 'Stage 2 API: /api/attendance/site-workers-today',
      },
    },
    {
      name: 'Materials',
      label: 'Materials',
      icon: 'cube-outline',
      activeIcon: 'cube',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Site Materials',
        subtitle: 'Requisitions & Site Stock',
        iconName: 'cube-outline',
        description:
          'Submit material requests for your construction site and confirm incoming deliveries.',
        plannedFeatures: [
          'Raise site material requisition requests',
          'Track delivery schedule & quantities',
          'Log material consumption on site',
          'View low-stock alerts for active site',
        ],
        endpointHint: 'Stage 2 API: /api/inventory/allocations',
      },
    },
    {
      name: 'Profile',
      label: 'Profile',
      icon: 'person-circle-outline',
      activeIcon: 'person-circle',
      component: ProfileScreen,
    },
  ],

  [SUPPORTED_ROLES.WORKER]: [
    {
      name: 'Home',
      label: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      component: WorkerDashboardScreen,
    },
    {
      name: 'MyWork',
      label: 'My Work',
      icon: 'hammer-outline',
      activeIcon: 'hammer',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'My Assigned Work',
        subtitle: 'Daily Site Tasks & Targets',
        iconName: 'hammer-outline',
        description:
          'View your daily assigned construction tasks, work zone details, and supervisor instructions.',
        plannedFeatures: [
          'Daily task checklist by floor/zone',
          'Task completion progress reporting',
          'Supervisor notes and safety requirements',
        ],
        endpointHint: 'Stage 2 API: /api/attendance/today & /api/work',
      },
    },
    {
      name: 'Attendance',
      label: 'Attendance',
      icon: 'location-outline',
      activeIcon: 'location',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'GPS Site Attendance',
        subtitle: 'Worker Check-In & Shift History',
        iconName: 'location-outline',
        description:
          'Record geofenced daily check-in and check-out on your assigned construction site.',
        plannedFeatures: [
          'Geofenced site check-in & check-out',
          'Shift timer and total hours worked',
          'Submit attendance correction request',
          'Monthly attendance history log',
        ],
        endpointHint: 'Stage 2 API: /api/attendance/check-in',
      },
    },
    {
      name: 'Updates',
      label: 'Updates',
      icon: 'megaphone-outline',
      activeIcon: 'megaphone',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Site Announcements',
        subtitle: 'Safety & Daily Briefings',
        iconName: 'megaphone-outline',
        description:
          'Stay informed on site safety notices, material arrivals, and shift changes.',
        plannedFeatures: [
          'Supervisor safety & PPE announcements',
          'Site schedule & gate logistics updates',
        ],
        endpointHint: 'Stage 2 API: /api/notifications',
      },
    },
    {
      name: 'Profile',
      label: 'Profile',
      icon: 'person-circle-outline',
      activeIcon: 'person-circle',
      component: ProfileScreen,
    },
  ],

  [SUPPORTED_ROLES.CLIENT]: [
    {
      name: 'Home',
      label: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      component: ClientDashboardScreen,
    },
    {
      name: 'Project',
      label: 'Project',
      icon: 'business-outline',
      activeIcon: 'business',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'My Project',
        subtitle: 'Secure Client API Required',
        iconName: 'business-outline',
        description:
          'Client project visibility will connect once the backend enforces authenticated client ownership on project endpoints. Global project data is withheld from client accounts.',
        plannedFeatures: [
          'Authenticated client-owned project progress',
          'Stage-by-stage construction milestones',
          'Assigned site supervisor contact details',
        ],
        endpointHint: 'Pending secure route auth: /api/dashboard/client-stats',
      },
    },
    {
      name: 'Updates',
      label: 'Updates',
      icon: 'newspaper-outline',
      activeIcon: 'newspaper',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Construction Updates',
        subtitle: 'Client Progress Timeline',
        iconName: 'newspaper-outline',
        description:
          'Follow stage-by-stage site updates, inspection clearances, and milestone highlights.',
        plannedFeatures: [
          'Chronological construction stage updates',
          'Supervisor milestone inspection notes',
          'Estimated handover timeline tracking',
        ],
        endpointHint: 'Stage 2 API: /api/dashboard/client-stats',
      },
    },
    {
      name: 'Documents',
      label: 'Documents',
      icon: 'document-text-outline',
      activeIcon: 'document-text',
      component: ModulePlaceholderScreen,
      initialParams: {
        title: 'Project Documents',
        subtitle: 'Plans, Receipts & Certificates',
        iconName: 'document-text-outline',
        description:
          'Access approved architectural plans, payment receipts, and quality test certificates.',
        plannedFeatures: [
          'Approved floor plans & drawings',
          'Milestone payment summary & receipts',
          'Quality & structural test reports',
        ],
        endpointHint: 'Stage 2 API: /api/payments & /api/projects',
      },
    },
    {
      name: 'Profile',
      label: 'Profile',
      icon: 'person-circle-outline',
      activeIcon: 'person-circle',
      component: ProfileScreen,
    },
  ],
};

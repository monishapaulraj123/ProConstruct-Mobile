/**
 * STAGE 1 UI MOCK DATA ONLY — Materials, Inventory & Site Requests
 * Separated from API services; used strictly for Stage 1 visual prototyping.
 */

export const MOCK_MATERIALS_INVENTORY = [
  {
    id: 'mock-mat-1',
    code: 'MAT-CEM-01',
    name: 'OPC 53 Grade Cement (50kg)',
    category: 'Binders & Cement',
    stockQty: 42,
    minLevel: 80,
    unit: 'Bags',
    location: 'SITE-101 Store',
    status: 'Low Stock',
  },
  {
    id: 'mock-mat-2',
    code: 'MAT-STL-12',
    name: 'Fe-550D TMT Steel Bars (12mm)',
    category: 'Reinforcement Steel',
    stockQty: 3.8,
    minLevel: 2.0,
    unit: 'Tons',
    location: 'Central Yard',
    status: 'In Stock',
  },
  {
    id: 'mock-mat-3',
    code: 'MAT-AGG-20',
    name: 'M-Sand Plastering Grade',
    category: 'Aggregates',
    stockQty: 14,
    minLevel: 20,
    unit: 'Units',
    location: 'SITE-101 Yard',
    status: 'Low Stock',
  },
  {
    id: 'mock-mat-4',
    code: 'MAT-PVC-04',
    name: 'UPVC Conduit Pipes (25mm)',
    category: 'Electrical',
    stockQty: 185,
    minLevel: 60,
    unit: 'Lengths',
    location: 'Main Warehouse',
    status: 'In Stock',
  },
];

export const MOCK_SUPERVISOR_MATERIAL_SUMMARY = {
  pendingRequests: 3,
  deliveriesScheduledToday: 1,
  lowStockItemsCount: 2,
  recentRequests: [
    {
      id: 'mock-req-1',
      code: 'MR-2026-041',
      materialName: 'OPC 53 Grade Cement',
      quantityLabel: '120 Bags',
      requestedBy: 'Arun Prakash',
      neededBy: '2026-11-29',
      status: 'Pending',
    },
    {
      id: 'mock-req-2',
      code: 'MR-2026-042',
      materialName: 'Waterproofing Compound (20L)',
      quantityLabel: '6 Drums',
      requestedBy: 'Arun Prakash',
      neededBy: '2026-11-28',
      status: 'Approved',
    },
    {
      id: 'mock-req-3',
      code: 'MR-2026-039',
      materialName: 'M-Sand Plastering Grade',
      quantityLabel: '12 Units',
      requestedBy: 'Arun Prakash',
      neededBy: '2026-11-27',
      status: 'In Transit',
    },
  ],
};

/**
 * PRC niyam - Production Readiness Checklist
 * The 32-item checklist from the Instagram reel by samajhgaya.tech
 * Categories: FAST, SECURE, RELIABLE, PRETTY, SCALABLE
 */

export interface ChecklistItem {
  id: number;
  category: 'FAST' | 'SECURE' | 'RELIABLE' | 'PRETTY' | 'SCALABLE';
  title: string;
  description: string;
  promptNumber: number; // Original prompt number from the reel
  implemented: boolean;
  status?: '✅' | '❌' | '⚠️';
}

// All 32 PRC niyam items
export const PRC_NIYAM_ITEMS: ChecklistItem[] = [
  // ⚡ FAST (7 items)
  { id: 1, category: 'FAST', title: 'Redis Caching', promptNumber: 1, description: 'Add Redis caching to my app' },
  { id: 2, category: 'FAST', title: 'API Pagination', promptNumber: 2, description: 'Paginate the API results' },
  { id: 3, category: 'FAST', title: 'Brotli Compression', promptNumber: 3, description: 'Enable Brotli compression' },
  { id: 4, category: 'FAST', title: 'Lazy-load Images', promptNumber: 4, description: 'Lazy-load the images' },
  { id: 5, category: 'FAST', title: 'Fix N+1 Queries', promptNumber: 5, description: 'Fix the N+1 queries' },
  { id: 6, category: 'FAST', title: 'Convert to WebP', promptNumber: 6, description: 'Convert photos to WebP' },
  { id: 7, category: 'FAST', title: 'Debounce Search', promptNumber: 7, description: 'Debounce the search box' },

  // 🔒 SECURE (6 items)
  { id: 8, category: 'SECURE', title: 'API Keys on Server', promptNumber: 8, description: 'Keep API keys on the server' },
  { id: 9, category: 'SECURE', title: 'Rate Limiting', promptNumber: 9, description: 'Add rate limiting' },
  { id: 10, category: 'SECURE', title: 'Argon2id Password Hashing', promptNumber: 10, description: 'Hash passwords with Argon2id' },
  { id: 11, category: 'SECURE', title: 'Secure Cookies', promptNumber: 11, description: 'Configure secure cookies' },
  { id: 12, category: 'SECURE', title: 'SQL Injection Prevention', promptNumber: 12, description: 'Prevent SQL injection' },
  { id: 13, category: 'SECURE', title: 'RBAC Implementation', promptNumber: 13, description: 'Implement RBAC' },

  // 🛟 RELIABLE (5 items)
  { id: 14, category: 'RELIABLE', title: 'Automated Rollbacks', promptNumber: 14, description: 'Implement automated rollbacks' },
  { id: 15, category: 'RELIABLE', title: 'p95 Latency Monitoring', promptNumber: 15, description: 'Monitor p95 API latency' },
  { id: 16, category: 'RELIABLE', title: 'API Timeouts', promptNumber: 16, description: 'Set API timeouts' },
  { id: 17, category: 'RELIABLE', title: 'Automated Backups', promptNumber: 17, description: 'Add automated backups' },
  { id: 18, category: 'RELIABLE', title: 'OpenTelemetry Tracing', promptNumber: 18, description: 'Add OpenTelemetry tracing' },
  { id: 19, category: 'RELIABLE', title: 'Integration Tests', promptNumber: 19, description: 'Add integration tests' },

  // ✨ PRETTY (6 items)
  { id: 20, category: 'PRETTY', title: 'Responsive Layouts', promptNumber: 21, description: 'Make layouts responsive' },
  { id: 21, category: 'PRETTY', title: 'Smooth Page Transitions', promptNumber: 22, description: 'Add smooth page transitions' },
  { id: 22, category: 'PRETTY', title: 'Skeleton Loaders', promptNumber: 23, description: 'Add skeleton loaders' },
  { id: 23, category: 'PRETTY', title: 'Proper Empty States', promptNumber: 24, description: 'Create proper empty states' },
  { id: 24, category: 'PRETTY', title: 'Optimistic UI', promptNumber: 25, description: 'Add optimistic UI' },
  { id: 25, category: 'PRETTY', title: 'Prevent Layout Shifts', promptNumber: 26, description: 'Prevent layout shifts' },

  // 📈 SCALABLE (6 items)
  { id: 26, category: 'SCALABLE', title: 'Job Queue', promptNumber: 27, description: 'Move heavy work to a job queue' },
  { id: 27, category: 'SCALABLE', title: 'Horizontal Scaling', promptNumber: 28, description: 'Implement horizontal scaling' },
  { id: 28, category: 'SCALABLE', title: 'Load Balancing', promptNumber: 29, description: 'Add load balancing' },
  { id: 29, category: 'SCALABLE', title: 'Circuit Breakers', promptNumber: 30, description: 'Implement circuit breakers' },
  { id: 30, category: 'SCALABLE', title: 'Idempotency Keys', promptNumber: 31, description: 'Use idempotency keys' },
  { id: 31, category: 'SCALABLE', title: 'Stateless Servers', promptNumber: 32, description: 'Keep servers stateless' },
];
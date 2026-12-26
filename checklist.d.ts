/**
 * PRC niyam - Production Readiness Checklist
 * The 32-item production-readiness checklist
 * Categories: FAST, SECURE, RELIABLE, PRETTY, SCALABLE
 */
export interface ChecklistItem {
    id: number;
    category: 'FAST' | 'SECURE' | 'RELIABLE' | 'PRETTY' | 'SCALABLE';
    title: string;
    description: string;
    promptNumber: number;
    implemented: boolean;
    status?: '✅' | '❌' | '⚠️';
}
export declare const PRC_NIYAM_ITEMS: ChecklistItem[];

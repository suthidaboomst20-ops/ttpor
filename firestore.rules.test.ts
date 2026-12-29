/**
 * Phase 0 Security Test Specification for OR TPP Hub Firestore Rules
 * Documents and verifies all "Dirty Dozen" adversarial payloads expect PERMISSION_DENIED.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  blockingRule: string;
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Case Read',
    operation: 'get',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isOwner(userId) requires request.auth != null'
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-b', email: 'other@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isOwner(userId) enforces request.auth.uid == userId'
  },
  {
    id: 3,
    name: 'Unverified Email Spoof',
    operation: 'create',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'suthida.boomst20@gmail.com', email_verified: false },
    payload: { id: 'TPP-OR-2570-01', ownerId: 'user-a' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isVerifiedUser() enforces request.auth.token.email_verified == true'
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { id: 'TPP-OR-2570-01', ownerId: 'user-b' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isValidSurgeryCase enforces data.ownerId == userId'
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Create',
    operation: 'create',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { id: 'TPP-OR-2570-01', ownerId: 'user-a', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isValidSurgeryCase enforces data.keys().hasOnly(...)'
  },
  {
    id: 6,
    name: 'Shadow Update Injection',
    operation: 'update',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { approvedBy: 'attacker' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'affectedKeys().hasOnly(...) rejects unallowlisted ghost fields'
  },
  {
    id: 7,
    name: 'Immutable Field Tampering',
    operation: 'update',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { ownerId: 'user-c', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt'
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp',
    operation: 'create',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { id: 'TPP-OR-2570-01', ownerId: 'user-a', createdAt: '2025-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time'
  },
  {
    id: 9,
    name: 'Resource and ID Poisoning',
    operation: 'create',
    path: '/users/user-a/cases/bad$id!with*symbols',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { id: 'bad$id!with*symbols', patientName: 'X'.repeat(2000) },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isValidId(caseId) and patientName.size() <= 200'
  },
  {
    id: 10,
    name: 'Orphan Subcollection Write (Master Gate Bypass)',
    operation: 'create',
    path: '/users/user-no-workspace/cases/TPP-OR-2570-01',
    auth: { uid: 'user-no-workspace', email: 'new@example.com', email_verified: true },
    payload: { id: 'TPP-OR-2570-01', ownerId: 'user-no-workspace' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'workspaceExists(userId) Master Gate requires parent /users/{userId}'
  },
  {
    id: 11,
    name: 'Value Poisoning on Update',
    operation: 'update',
    path: '/users/user-a/cases/TPP-OR-2570-01',
    auth: { uid: 'user-a', email: 'user-a@example.com', email_verified: true },
    payload: { age: 'invalid-string', operations: Array(50).fill({ procedureName: 'overflow' }) },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'isValidSurgeryCase enforces age is number and operations.size() <= 30'
  },
  {
    id: 12,
    name: 'Terminal State Violation on Resolved Incident',
    operation: 'update',
    path: '/users/user-a/incidents/INC-100001',
    auth: { uid: 'user-a', email: 'other-staff@example.com', email_verified: true },
    existing: { status: 'resolved', ownerId: 'user-a' },
    payload: { status: 'in_progress' },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'existing().status != "resolved" || isAdmin()'
  }
];

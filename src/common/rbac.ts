import { Role, Permission } from '@/types';

// Role to permissions mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  CENTRALBANK_SUPERVISOR: [
    'manage_banks',
    'manage_users',
    'manage_access_profiles',
    'review_cases',
    'approve_cases',
    'approve_rules',
    'view_scoring',
    'access_btin',
    'view_audit',
    'view_analytics',
  ],
  CENTRALBANK_DATA_ANALYST: [
    'review_cases',
    'view_scoring',
    'access_btin',
    'view_analytics',
  ],
  CONSORTIUM_ADMIN: [
    'manage_banks',
    'manage_users',
    'manage_access_profiles',
    'view_audit',
    'view_analytics',
  ],
  BANK_ADMIN: [
    'manage_users',
    'submit_cases',
    'view_scoring',
    'view_analytics',
  ],
  BANK_FRAUD_ANALYST: [
    'submit_cases',
    'view_scoring',
    'access_btin',
  ],
  BANK_RISK_OFFICER: [
    'submit_cases',
    'manage_rules',
    'view_scoring',
    'access_btin',
  ],
  INTERNAL_AUDITOR: [
    'view_audit',
    'view_analytics',
  ],
};

// Route access by role
export const ROUTE_ACCESS: Record<string, Role[]> = {
  '/banks': ['CENTRALBANK_SUPERVISOR', 'CONSORTIUM_ADMIN'],
  '/banks/users': ['CENTRALBANK_SUPERVISOR', 'CONSORTIUM_ADMIN', 'BANK_ADMIN'],
  '/banks/access-profiles': ['CENTRALBANK_SUPERVISOR', 'CONSORTIUM_ADMIN'],
  '/cases': ['BANK_FRAUD_ANALYST', 'BANK_RISK_OFFICER', 'BANK_ADMIN', 'CENTRALBANK_SUPERVISOR', 'CENTRALBANK_DATA_ANALYST'],
  '/cases/submit': ['BANK_FRAUD_ANALYST', 'BANK_RISK_OFFICER', 'BANK_ADMIN'],
  '/cases/review': ['CENTRALBANK_SUPERVISOR', 'CENTRALBANK_DATA_ANALYST'],
  '/rules': ['BANK_RISK_OFFICER', 'BANK_ADMIN', 'CENTRALBANK_SUPERVISOR'],
  '/scoring': ['BANK_FRAUD_ANALYST', 'BANK_RISK_OFFICER', 'CENTRALBANK_DATA_ANALYST', 'CENTRALBANK_SUPERVISOR'],
  '/btin': ['BANK_FRAUD_ANALYST', 'BANK_RISK_OFFICER', 'CENTRALBANK_SUPERVISOR', 'CENTRALBANK_DATA_ANALYST'],
  '/audit': ['INTERNAL_AUDITOR', 'CENTRALBANK_SUPERVISOR', 'CONSORTIUM_ADMIN'],
  '/analytics': ['CENTRALBANK_SUPERVISOR', 'CENTRALBANK_DATA_ANALYST', 'CONSORTIUM_ADMIN', 'BANK_ADMIN', 'BANK_RISK_OFFICER'],
  '/masters': ['CONSORTIUM_ADMIN'],
};

export function hasPermission(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessRoute(role: Role | undefined, path: string): boolean {
  if (!role) return false;
  const allowedRoles = ROUTE_ACCESS[path];
  if (!allowedRoles) return true; // public route
  return allowedRoles.includes(role);
}

export function isCentralBankRole(role: Role | undefined): boolean {
  if (!role) return false;
  return ['CENTRALBANK_SUPERVISOR', 'CENTRALBANK_DATA_ANALYST', 'CONSORTIUM_ADMIN'].includes(role);
}

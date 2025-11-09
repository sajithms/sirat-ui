import { useAppSelector } from '@/app/hooks';
import { Permission } from '@/types';
import { hasPermission } from '../rbac';

export function useCan(permission: Permission): boolean {
  const user = useAppSelector((state) => state.auth.user);
  return hasPermission(user?.role, permission);
}

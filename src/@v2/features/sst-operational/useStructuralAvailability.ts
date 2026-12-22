import { useQuery } from 'react-query';
import { useAuth } from 'core/contexts/AuthContext';
import { sstGet } from './api';
import type { StructuralTarget } from './structural-review-model';

export type StructuralAvailability = {
  canRead: boolean;
  canUpdate: boolean;
  canConfigure: boolean;
  reason?: string;
};

export function useStructuralAvailability(
  companyId: string,
  target?: StructuralTarget,
  enabled = true,
) {
  const { user } = useAuth();
  return useQuery<StructuralAvailability>(
    [
      'sst-structural-availability',
      user?.id,
      user?.companyId,
      companyId,
      target?.table,
      target?.id,
    ],
    () =>
      sstGet(
        companyId,
        `/sst-operational/structure/availability?table=${target!.table}&id=${encodeURIComponent(target!.id)}`,
      ),
    {
      enabled: Boolean(enabled && user?.id && companyId && target?.id),
      retry: false,
      staleTime: 0,
    },
  );
}

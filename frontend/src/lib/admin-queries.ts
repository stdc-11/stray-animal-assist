import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdoptionApplicationStatus, StrayReportStatus } from '@/data/admin';
import type { Rescue, Shelter } from '@/data/rescues';
import {
  createRescue,
  deleteRescue,
  getAdoptionApplications,
  getRescues,
  getShelters,
  getStrayReports,
  resetAdminPrototypeData,
  updateAdoptionApplicationStatus,
  updateRescue,
  updateStrayReportStatus,
  type RescueProfileInput,
} from './api';

export const adminQueryKeys = {
  rescues: ['rescues'] as const,
  rescuesFiltered: (filters: Record<string, string>) => ['rescues', filters] as const,
  shelters: ['shelters'] as const,
  adoptions: ['admin', 'adoption-applications'] as const,
  reports: ['admin', 'stray-reports'] as const,
};

export function useRescuesQuery(filters: Record<string, string> = {}, initialData?: Rescue[]) {
  return useQuery({
    queryKey:
      Object.keys(filters).length > 0
        ? adminQueryKeys.rescuesFiltered(filters)
        : adminQueryKeys.rescues,
    queryFn: () => getRescues(filters),
    ...(initialData ? { initialData } : {}),
  });
}

export function useSheltersQuery(initialData?: Shelter[]) {
  return useQuery({
    queryKey: adminQueryKeys.shelters,
    queryFn: getShelters,
    ...(initialData ? { initialData } : {}),
  });
}

export function useAdoptionApplicationsQuery() {
  return useQuery({
    queryKey: adminQueryKeys.adoptions,
    queryFn: getAdoptionApplications,
  });
}

export function useStrayReportsQuery() {
  return useQuery({
    queryKey: adminQueryKeys.reports,
    queryFn: getStrayReports,
  });
}

export function useUpdateAdoptionStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AdoptionApplicationStatus }) =>
      updateAdoptionApplicationStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.adoptions });
    },
  });
}

export function useUpdateStrayReportStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: StrayReportStatus }) =>
      updateStrayReportStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.reports });
    },
  });
}

export function useCreateRescueMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RescueProfileInput) => createRescue(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.rescues });
    },
  });
}

export function useUpdateRescueMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, input }: { slug: string; input: Omit<Rescue, 'slug'> }) =>
      updateRescue(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.rescues });
    },
  });
}

export function useDeleteRescueMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => deleteRescue(slug),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.rescues });
    },
  });
}

export function useResetPrototypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetAdminPrototypeData,
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
}

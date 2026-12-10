import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { RescuePhoto } from '@/components/site/rescue-photo';
import { SiteButton } from '@/components/site/site-button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Rescue, Shelter } from '@/data/rescues';
import {
  useCreateRescueMutation,
  useDeleteRescueMutation,
  useUpdateRescueMutation,
} from '@/lib/admin-queries';
import { rescueStatusOptions } from '@/lib/inquiry-schemas';
import { RescueStatusBadge } from './admin-badges';
import { RescueProfileDialog, type RescueDraft } from './rescue-profile-dialog';

export function RescueProfilesTab({
  rescues,
  shelters,
  dialogOpen,
  onDialogOpenChange,
  editingRescue,
  onEditRescue,
  onStartCreate,
  initialDraft,
}: {
  rescues: Rescue[];
  shelters: Shelter[];
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
  editingRescue: Rescue | null;
  onEditRescue: (rescue: Rescue) => void;
  onStartCreate: () => void;
  initialDraft: RescueDraft | null;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Rescue['status']>('All');
  const [shelterFilter, setShelterFilter] = useState<string>('All');
  const [rescueToDelete, setRescueToDelete] = useState<Rescue | null>(null);

  const createRescue = useCreateRescueMutation();
  const updateRescue = useUpdateRescueMutation();
  const deleteRescue = useDeleteRescueMutation();

  const shelterBySlug = useMemo(() => new Map(shelters.map((s) => [s.slug, s])), [shelters]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rescues.filter((rescue) => {
      if (statusFilter !== 'All' && rescue.status !== statusFilter) return false;
      if (shelterFilter !== 'All' && rescue.shelter !== shelterFilter) return false;
      if (!term) return true;
      return (
        rescue.name.toLowerCase().includes(term) ||
        rescue.type.toLowerCase().includes(term) ||
        rescue.personality.toLowerCase().includes(term) ||
        rescue.slug.toLowerCase().includes(term)
      );
    });
  }, [rescues, statusFilter, shelterFilter, search]);

  const handleSave = async (values: Omit<Rescue, 'slug'> & { slug?: string }) => {
    if (editingRescue) {
      await updateRescue.mutateAsync({
        slug: editingRescue.slug,
        input: {
          name: values.name,
          type: values.type,
          age: values.age,
          gender: values.gender,
          shelter: values.shelter,
          personality: values.personality,
          goodWith: values.goodWith,
          status: values.status,
          photos: values.photos,
        },
      });
      toast.success(`Updated rescue profile for ${values.name}.`);
    } else {
      const created = await createRescue.mutateAsync(values);
      toast.success(`Posted ${created.name} to the rescues page.`);
    }
    onDialogOpenChange(false);
  };

  const handleConfirmDelete = () => {
    if (!rescueToDelete) return;
    const target = rescueToDelete;
    deleteRescue.mutate(target.slug, {
      onSuccess: () => {
        setRescueToDelete(null);
        toast.success(`Deleted ${target.name} from rescue profiles.`);
      },
    });
  };

  return (
    <div className='space-y-5'>
      <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
        <div className='flex flex-wrap items-center gap-2'>
          {(['All', ...rescueStatusOptions] as const).map((status) => (
            <button
              key={status}
              type='button'
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                statusFilter === status
                  ? 'bg-foreground text-primary-foreground'
                  : 'bg-chip text-muted-foreground hover:bg-secondary-hover'
              }`}
            >
              {status}
            </button>
          ))}

          <select
            aria-label='Filter rescues by shelter'
            value={shelterFilter}
            onChange={(e) => setShelterFilter(e.target.value)}
            className='h-9 rounded-full border border-line-input bg-card px-3.5 text-sm font-medium text-foreground outline-none focus:border-plum'
          >
            <option value='All'>All shelters</option>
            {shelters.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.location}
              </option>
            ))}
          </select>
        </div>

        <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
          <div className='relative w-full sm:w-64'>
            <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search name, breed, trait...'
              aria-label='Search rescue profiles'
              className='pl-9'
            />
          </div>
          <SiteButton variant='primary' size='md' onClick={onStartCreate}>
            <Plus className='size-4' /> Post Rescue Profile
          </SiteButton>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className='rounded-xl border border-dashed border-line-strong py-16 text-center text-sm text-muted-foreground'>
          No rescue profiles match your current filter.
        </div>
      ) : (
        <div className='overflow-hidden rounded-xl border border-border bg-card'>
          <Table>
            <TableHeader>
              <TableRow className='bg-surface-soft/70 hover:bg-surface-soft/70'>
                <TableHead className='px-4'>Rescue</TableHead>
                <TableHead className='hidden sm:table-cell'>Details</TableHead>
                <TableHead className='hidden md:table-cell'>Shelter</TableHead>
                <TableHead className='hidden lg:table-cell'>Good With</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='px-4 text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((rescue) => {
                const shelterInfo = shelterBySlug.get(rescue.shelter);
                return (
                  <TableRow key={rescue.slug}>
                    <TableCell className='px-4 py-3'>
                      <div className='flex items-center gap-3'>
                        <RescuePhoto
                          rescue={rescue}
                          className='size-12 shrink-0 rounded-lg border border-border'
                        />
                        <div>
                          <p className='font-semibold text-foreground'>{rescue.name}</p>
                          <p className='text-xs text-muted-foreground'>/{rescue.slug}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='hidden sm:table-cell'>
                      <p className='font-medium text-foreground'>
                        {rescue.type} · {rescue.gender}
                      </p>
                      <p className='text-xs text-muted-foreground'>{rescue.age}</p>
                    </TableCell>
                    <TableCell className='hidden md:table-cell'>
                      <p className='text-foreground'>{shelterInfo?.location ?? rescue.shelter}</p>
                      <p className='text-xs text-muted-foreground'>{shelterInfo?.name ?? ''}</p>
                    </TableCell>
                    <TableCell className='hidden max-w-[220px] lg:table-cell'>
                      <div className='flex flex-wrap gap-1'>
                        {rescue.goodWith.length > 0 ? (
                          rescue.goodWith.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant='secondary' className='font-normal'>
                              {tag}
                            </Badge>
                          ))
                        ) : (
                          <span className='text-xs text-muted-foreground'>—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <RescueStatusBadge status={rescue.status} />
                    </TableCell>
                    <TableCell className='px-4 text-right'>
                      <div className='inline-flex items-center justify-end gap-1.5'>
                        <Link
                          to='/rescues/$slug'
                          params={{ slug: rescue.slug }}
                          className='inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
                          aria-label={`View ${rescue.name} public page`}
                        >
                          <ExternalLink className='size-4' />
                        </Link>
                        <SiteButton
                          variant='secondary'
                          size='sm'
                          onClick={() => onEditRescue(rescue)}
                          aria-label={`Edit ${rescue.name}`}
                        >
                          <Pencil className='size-3.5' />
                          <span className='hidden sm:inline'>Edit</span>
                        </SiteButton>
                        <SiteButton
                          variant='ghost'
                          size='sm'
                          onClick={() => setRescueToDelete(rescue)}
                          aria-label={`Delete ${rescue.name}`}
                          className='text-destructive hover:bg-destructive/10 hover:text-destructive'
                        >
                          <Trash2 className='size-4' />
                        </SiteButton>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <RescueProfileDialog
        open={dialogOpen}
        onOpenChange={onDialogOpenChange}
        editingRescue={editingRescue}
        initialDraft={initialDraft}
        shelters={shelters}
        onSubmitRescue={handleSave}
        submitting={createRescue.isPending || updateRescue.isPending}
      />

      <AlertDialog
        open={rescueToDelete !== null}
        onOpenChange={(open) => !open && setRescueToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {rescueToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes {rescueToDelete?.name} from the rescues directory and admin list. You can
              always post a new profile later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            >
              Delete Profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

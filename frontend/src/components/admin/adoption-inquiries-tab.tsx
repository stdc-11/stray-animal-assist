import { useMemo, useState } from 'react';
import { Check, Eye, Home, Mail, Phone, Search, ShieldCheck, User, X } from 'lucide-react';
import { toast } from 'sonner';
import { SiteButton } from '@/components/site/site-button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  formatAdminDate,
  type AdoptionApplication,
  type AdoptionApplicationStatus,
} from '@/data/admin';
import type { Rescue } from '@/data/rescues';
import { useUpdateAdoptionStatusMutation } from '@/lib/admin-queries';
import { InquiryStatusBadge } from './admin-badges';

const statusFilters: Array<{ value: 'All' | AdoptionApplicationStatus; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Submitted', label: 'Pending' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
];

export function AdoptionInquiriesTab({
  applications,
  rescues,
}: {
  applications: AdoptionApplication[];
  rescues: Rescue[];
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | AdoptionApplicationStatus>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdoptionApplication | null>(null);
  const updateStatus = useUpdateAdoptionStatusMutation();

  const rescueBySlug = useMemo(
    () => new Map(rescues.map((rescue) => [rescue.slug, rescue])),
    [rescues],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (!term) return true;
      const fullName = `${app.firstName} ${app.lastName}`.toLowerCase();
      const animalName = app.animalSlug
        ? (rescueBySlug.get(app.animalSlug)?.name ?? app.animalSlug).toLowerCase()
        : '';
      return (
        fullName.includes(term) ||
        app.email.toLowerCase().includes(term) ||
        app.city.toLowerCase().includes(term) ||
        app.companion.toLowerCase().includes(term) ||
        animalName.includes(term)
      );
    });
  }, [applications, statusFilter, search, rescueBySlug]);

  const handleDecision = (app: AdoptionApplication, status: AdoptionApplicationStatus) => {
    updateStatus.mutate(
      { id: app.id, status },
      {
        onSuccess: (updated) => {
          if (selected?.id === updated.id) setSelected(updated);
          const actionWord =
            status === 'Approved'
              ? 'approved'
              : status === 'Rejected'
                ? 'rejected'
                : 'moved back to pending';
          toast.success(`Adoption inquiry from ${app.firstName} ${app.lastName} ${actionWord}.`);
        },
      },
    );
  };

  return (
    <div className='space-y-5'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div
          className='flex flex-wrap items-center gap-2'
          role='group'
          aria-label='Filter adoption inquiries'
        >
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              type='button'
              aria-pressed={statusFilter === filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                statusFilter === filter.value
                  ? 'bg-foreground text-primary-foreground'
                  : 'bg-chip text-muted-foreground hover:bg-secondary-hover'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className='relative w-full sm:max-w-xs'>
          <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search applicant, city, or animal...'
            aria-label='Search adoption inquiries'
            className='pl-9'
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className='rounded-xl border border-dashed border-line-strong py-16 text-center text-sm text-muted-foreground'>
          No adoption inquiries match your current filter.
        </div>
      ) : (
        <div className='overflow-hidden rounded-xl border border-border bg-card'>
          <Table>
            <TableHeader>
              <TableRow className='bg-surface-soft/70 hover:bg-surface-soft/70'>
                <TableHead className='px-4'>Applicant</TableHead>
                <TableHead>Applying For</TableHead>
                <TableHead className='hidden md:table-cell'>Home & City</TableHead>
                <TableHead className='hidden sm:table-cell'>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='px-4 text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((app) => {
                const targetRescue = app.animalSlug ? rescueBySlug.get(app.animalSlug) : undefined;
                return (
                  <TableRow key={app.id}>
                    <TableCell className='px-4 py-3.5'>
                      <p className='font-semibold text-foreground'>
                        {app.firstName} {app.lastName}
                      </p>
                      <p className='text-xs text-muted-foreground'>{app.email}</p>
                    </TableCell>
                    <TableCell>
                      {targetRescue ? (
                        <div>
                          <p className='font-medium text-foreground'>{targetRescue.name}</p>
                          <p className='text-xs text-muted-foreground'>{targetRescue.type}</p>
                        </div>
                      ) : (
                        <div>
                          <p className='font-medium text-foreground'>
                            {app.animalSlug ?? `${app.companion} (General)`}
                          </p>
                          <p className='text-xs text-muted-foreground'>Open inquiry</p>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className='hidden md:table-cell'>
                      <p className='text-foreground'>
                        {app.homeType} · {app.ownership}
                      </p>
                      <p className='text-xs text-muted-foreground'>{app.city}</p>
                    </TableCell>
                    <TableCell className='hidden text-muted-foreground sm:table-cell'>
                      {formatAdminDate(app.createdAt)}
                    </TableCell>
                    <TableCell>
                      <InquiryStatusBadge status={app.status} />
                    </TableCell>
                    <TableCell className='px-4 text-right'>
                      <div className='inline-flex items-center justify-end gap-1.5'>
                        <SiteButton
                          variant='ghost'
                          size='sm'
                          onClick={() => setSelected(app)}
                          aria-label={`Review ${app.firstName} ${app.lastName}`}
                        >
                          <Eye className='size-4' />
                          <span className='hidden sm:inline'>Review</span>
                        </SiteButton>
                        {app.status !== 'Approved' && (
                          <SiteButton
                            variant='soft'
                            size='sm'
                            onClick={() => handleDecision(app, 'Approved')}
                            aria-label={`Approve ${app.firstName} ${app.lastName}`}
                          >
                            <Check className='size-4' />
                            <span className='hidden lg:inline'>Approve</span>
                          </SiteButton>
                        )}
                        {app.status !== 'Rejected' && (
                          <SiteButton
                            variant='secondary'
                            size='sm'
                            onClick={() => handleDecision(app, 'Rejected')}
                            aria-label={`Reject ${app.firstName} ${app.lastName}`}
                          >
                            <X className='size-4' />
                            <span className='hidden lg:inline'>Reject</span>
                          </SiteButton>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
          {selected && (
            <>
              <DialogHeader>
                <div className='flex flex-wrap items-center gap-2.5 pr-6'>
                  <DialogTitle className='text-xl'>
                    {selected.firstName} {selected.lastName}
                  </DialogTitle>
                  <InquiryStatusBadge status={selected.status} />
                </div>
                <DialogDescription>
                  Submitted on {formatAdminDate(selected.createdAt)} ·{' '}
                  {selected.animalSlug
                    ? `Applying for ${rescueBySlug.get(selected.animalSlug)?.name ?? selected.animalSlug}`
                    : `General ${selected.companion} inquiry`}
                </DialogDescription>
              </DialogHeader>

              <div className='space-y-5 text-sm'>
                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <User className='size-4 text-plum' /> Applicant & Contact
                  </h3>
                  <dl className='mt-3 grid gap-3 sm:grid-cols-2'>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Email</dt>
                      <dd className='mt-0.5 flex items-center gap-1.5 font-medium'>
                        <Mail className='size-3.5 text-muted-foreground' />
                        {selected.email}
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Phone</dt>
                      <dd className='mt-0.5 flex items-center gap-1.5 font-medium'>
                        <Phone className='size-3.5 text-muted-foreground' />
                        {selected.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Date of birth</dt>
                      <dd className='mt-0.5 font-medium'>{selected.birthDate}</dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Address</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.address}, {selected.city}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <Home className='size-4 text-plum' /> Home & Care Plan
                  </h3>
                  <dl className='mt-3 grid gap-3 sm:grid-cols-3'>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Home type</dt>
                      <dd className='mt-0.5 font-medium'>{selected.homeType}</dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Ownership</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.ownership}
                        {selected.landlordAllowsPets
                          ? ` (Landlord allows: ${selected.landlordAllowsPets})`
                          : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Living area</dt>
                      <dd className='mt-0.5 font-medium'>{selected.livingArea}</dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Household</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.adults} adults · {selected.children} children
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Hours alone / day</dt>
                      <dd className='mt-0.5 font-medium'>{selected.hoursAlone} hrs</dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Other pets</dt>
                      <dd className='mt-0.5 font-medium'>{selected.otherPets ?? 'None listed'}</dd>
                    </div>
                  </dl>

                  <div className='mt-4 space-y-3 border-t border-border pt-3'>
                    <div>
                      <p className='text-xs text-muted-foreground'>Animal experience</p>
                      <p className='mt-1 leading-relaxed text-foreground'>{selected.experience}</p>
                    </div>
                    <div>
                      <p className='text-xs text-muted-foreground'>Reason for adopting</p>
                      <p className='mt-1 leading-relaxed text-foreground'>{selected.reason}</p>
                    </div>
                  </div>
                </section>

                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <ShieldCheck className='size-4 text-plum' /> Screening & References
                  </h3>
                  <dl className='mt-3 grid gap-3 sm:grid-cols-2'>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Personal reference</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.referenceName} ({selected.referencePhone})
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Vet reference</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.vetReference ?? 'Not provided'}
                      </dd>
                    </div>
                  </dl>
                  <div className='mt-3 flex flex-wrap gap-2'>
                    <Badge variant='secondary'>
                      Home visit: {selected.homeVisitConsent ? 'Agreed' : 'No'}
                    </Badge>
                    <Badge variant='secondary'>
                      Return policy: {selected.returnPolicyConsent ? 'Agreed' : 'No'}
                    </Badge>
                    <Badge variant='secondary'>
                      ID uploaded: {selected.idPhoto ? 'Yes' : 'No'}
                    </Badge>
                    <Badge variant='secondary'>Home photos: {selected.homePhotos.length}</Badge>
                  </div>
                </section>
              </div>

              <DialogFooter className='gap-2 pt-2'>
                {selected.status !== 'Submitted' && (
                  <SiteButton variant='ghost' onClick={() => handleDecision(selected, 'Submitted')}>
                    Mark Pending
                  </SiteButton>
                )}
                {selected.status !== 'Rejected' && (
                  <SiteButton
                    variant='secondary'
                    onClick={() => handleDecision(selected, 'Rejected')}
                  >
                    <X className='size-4' /> Reject
                  </SiteButton>
                )}
                {selected.status !== 'Approved' && (
                  <SiteButton
                    variant='primary'
                    onClick={() => handleDecision(selected, 'Approved')}
                  >
                    <Check className='size-4' /> Approve Inquiry
                  </SiteButton>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

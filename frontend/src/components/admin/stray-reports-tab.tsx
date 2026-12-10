import { useMemo, useState } from 'react';
import { Check, ExternalLink, Eye, MapPin, PawPrint, Phone, Search, User, X } from 'lucide-react';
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
import { formatAdminDate, type StrayReport, type StrayReportStatus } from '@/data/admin';
import { useUpdateStrayReportStatusMutation } from '@/lib/admin-queries';
import { InquiryStatusBadge, UrgencyBadge } from './admin-badges';

const statusFilters: Array<{ value: 'All' | StrayReportStatus; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'New', label: 'Pending' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
];

export function StrayReportsTab({
  reports,
  onCreateRescueFromReport,
}: {
  reports: StrayReport[];
  onCreateRescueFromReport: (report: StrayReport) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'All' | StrayReportStatus>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<StrayReport | null>(null);
  const updateStatus = useUpdateStrayReportStatusMutation();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusFilter !== 'All' && report.status !== statusFilter) return false;
      if (!term) return true;
      const reporter = `${report.firstName} ${report.lastName}`.toLowerCase();
      return (
        reporter.includes(term) ||
        report.locationText.toLowerCase().includes(term) ||
        report.animalType.toLowerCase().includes(term) ||
        report.details.toLowerCase().includes(term) ||
        report.conditions.some((c) => c.toLowerCase().includes(term))
      );
    });
  }, [reports, statusFilter, search]);

  const handleDecision = (report: StrayReport, status: StrayReportStatus) => {
    updateStatus.mutate(
      { id: report.id, status },
      {
        onSuccess: (updated) => {
          if (selected?.id === updated.id) setSelected(updated);
          const actionWord =
            status === 'Approved'
              ? 'approved for rescue response'
              : status === 'Rejected'
                ? 'rejected'
                : 'moved back to pending';
          toast.success(
            `Stray report (${report.animalType} at ${report.locationText}) ${actionWord}.`,
          );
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
          aria-label='Filter stray reports'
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
            placeholder='Search location, reporter, or condition...'
            aria-label='Search stray reports'
            className='pl-9'
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className='rounded-xl border border-dashed border-line-strong py-16 text-center text-sm text-muted-foreground'>
          No rescue reports match your current filter.
        </div>
      ) : (
        <div className='overflow-hidden rounded-xl border border-border bg-card'>
          <Table>
            <TableHeader>
              <TableRow className='bg-surface-soft/70 hover:bg-surface-soft/70'>
                <TableHead className='px-4'>Animal & Condition</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead className='hidden md:table-cell'>Location</TableHead>
                <TableHead className='hidden sm:table-cell'>Reporter</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='px-4 text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className='px-4 py-3.5'>
                    <p className='font-semibold text-foreground'>
                      {report.animalCount} {report.animalType}
                      {report.animalCount > 1 ? 's' : ''}
                    </p>
                    <p className='text-xs text-muted-foreground'>{report.conditions.join(', ')}</p>
                  </TableCell>
                  <TableCell>
                    <UrgencyBadge urgency={report.urgency} />
                  </TableCell>
                  <TableCell className='hidden max-w-[240px] md:table-cell'>
                    <p className='truncate font-medium text-foreground'>{report.locationText}</p>
                    <p className='text-xs text-muted-foreground'>{report.stillThere}</p>
                  </TableCell>
                  <TableCell className='hidden sm:table-cell'>
                    <p className='text-foreground'>
                      {report.firstName} {report.lastName}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {formatAdminDate(report.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <InquiryStatusBadge status={report.status} />
                  </TableCell>
                  <TableCell className='px-4 text-right'>
                    <div className='inline-flex items-center justify-end gap-1.5'>
                      <SiteButton
                        variant='ghost'
                        size='sm'
                        onClick={() => setSelected(report)}
                        aria-label={`Review report from ${report.firstName} ${report.lastName}`}
                      >
                        <Eye className='size-4' />
                        <span className='hidden sm:inline'>Review</span>
                      </SiteButton>
                      {report.status !== 'Approved' && (
                        <SiteButton
                          variant='soft'
                          size='sm'
                          onClick={() => handleDecision(report, 'Approved')}
                          aria-label={`Approve report from ${report.firstName} ${report.lastName}`}
                        >
                          <Check className='size-4' />
                          <span className='hidden lg:inline'>Approve</span>
                        </SiteButton>
                      )}
                      {report.status !== 'Rejected' && (
                        <SiteButton
                          variant='secondary'
                          size='sm'
                          onClick={() => handleDecision(report, 'Rejected')}
                          aria-label={`Reject report from ${report.firstName} ${report.lastName}`}
                        >
                          <X className='size-4' />
                          <span className='hidden lg:inline'>Reject</span>
                        </SiteButton>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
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
                    {selected.animalCount} {selected.animalType}
                    {selected.animalCount > 1 ? 's' : ''} Reported
                  </DialogTitle>
                  <UrgencyBadge urgency={selected.urgency} />
                  <InquiryStatusBadge status={selected.status} />
                </div>
                <DialogDescription>
                  Reported on {formatAdminDate(selected.createdAt)} · {selected.urgency}
                </DialogDescription>
              </DialogHeader>

              <div className='space-y-5 text-sm'>
                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <PawPrint className='size-4 text-plum' /> Animal & Situation
                  </h3>
                  <div className='mt-3 flex flex-wrap gap-1.5'>
                    {selected.conditions.map((condition) => (
                      <Badge key={condition} variant='secondary'>
                        {condition}
                      </Badge>
                    ))}
                  </div>
                  <p className='mt-3 leading-relaxed text-foreground'>{selected.details}</p>
                </section>

                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <MapPin className='size-4 text-plum' /> Location
                  </h3>
                  <p className='mt-2 font-medium text-foreground'>{selected.locationText}</p>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    Animal still there: {selected.stillThere}
                  </p>
                  {selected.latitude !== null && selected.longitude !== null && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${selected.latitude},${selected.longitude}`}
                      target='_blank'
                      rel='noreferrer'
                      className='mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-plum hover:underline'
                    >
                      Open pinned coordinates ({selected.latitude}, {selected.longitude})
                      <ExternalLink className='size-3.5' />
                    </a>
                  )}
                </section>

                <section className='rounded-xl border border-border bg-surface-soft/60 p-4'>
                  <h3 className='flex items-center gap-2 font-semibold text-foreground'>
                    <User className='size-4 text-plum' /> Reporter Contact
                  </h3>
                  <dl className='mt-3 grid gap-3 sm:grid-cols-2'>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Name</dt>
                      <dd className='mt-0.5 font-medium'>
                        {selected.firstName} {selected.lastName}
                      </dd>
                    </div>
                    <div>
                      <dt className='text-xs text-muted-foreground'>Phone</dt>
                      <dd className='mt-0.5 flex items-center gap-1.5 font-medium'>
                        <Phone className='size-3.5 text-muted-foreground' />
                        {selected.phone}
                      </dd>
                    </div>
                    <div className='sm:col-span-2'>
                      <dt className='text-xs text-muted-foreground'>Email</dt>
                      <dd className='mt-0.5 font-medium'>{selected.email}</dd>
                    </div>
                  </dl>
                </section>
              </div>

              <DialogFooter className='flex-wrap gap-2 pt-2'>
                <SiteButton
                  variant='soft'
                  onClick={() => {
                    const current = selected;
                    setSelected(null);
                    onCreateRescueFromReport(current);
                  }}
                >
                  <PawPrint className='size-4' /> Post as Rescue Profile
                </SiteButton>
                <div className='flex flex-wrap gap-2 sm:ml-auto'>
                  {selected.status !== 'New' && (
                    <SiteButton variant='ghost' onClick={() => handleDecision(selected, 'New')}>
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
                      <Check className='size-4' /> Approve Report
                    </SiteButton>
                  )}
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

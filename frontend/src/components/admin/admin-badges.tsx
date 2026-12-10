import { Badge } from '@/components/ui/badge';
import type { AdoptionApplicationStatus, StrayReportStatus } from '@/data/admin';
import type { Rescue } from '@/data/rescues';

export function InquiryStatusBadge({
  status,
}: {
  status: AdoptionApplicationStatus | StrayReportStatus;
}) {
  if (status === 'Approved') {
    return (
      <Badge className='border-success-border bg-success-bg text-success-text hover:bg-success-bg'>
        Approved
      </Badge>
    );
  }
  if (status === 'Rejected') {
    return <Badge variant='destructive'>Rejected</Badge>;
  }
  return (
    <Badge variant='secondary' className='bg-accent text-plum hover:bg-accent'>
      {status === 'New' ? 'Pending Review' : 'Submitted'}
    </Badge>
  );
}

export function RescueStatusBadge({ status }: { status: Rescue['status'] }) {
  switch (status) {
    case 'Available':
      return (
        <Badge className='border-success-border bg-success-bg text-success-text hover:bg-success-bg'>
          Available
        </Badge>
      );
    case 'Pending':
      return (
        <Badge variant='secondary' className='bg-accent text-plum hover:bg-accent'>
          Pending
        </Badge>
      );
    case 'Adopted':
      return <Badge variant='default'>Adopted</Badge>;
    case 'Fostered':
      return <Badge variant='outline'>Fostered</Badge>;
  }
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  if (urgency.startsWith('Emergency')) {
    return <Badge variant='destructive'>Emergency</Badge>;
  }
  if (urgency.startsWith('Soon')) {
    return (
      <Badge variant='secondary' className='bg-accent text-plum hover:bg-accent'>
        Soon
      </Badge>
    );
  }
  return <Badge variant='secondary'>Not urgent</Badge>;
}

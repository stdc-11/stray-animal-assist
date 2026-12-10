import { useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  PawPrint,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { AdoptionInquiriesTab } from '@/components/admin/adoption-inquiries-tab';
import type { RescueDraft } from '@/components/admin/rescue-profile-dialog';
import { RescueProfilesTab } from '@/components/admin/rescue-profiles-tab';
import { StrayReportsTab } from '@/components/admin/stray-reports-tab';
import { Container } from '@/components/site/container';
import { pageHead } from '@/components/site/page-header';
import { SiteButton, siteButtonClasses } from '@/components/site/site-button';
import { SiteLayout } from '@/components/site/site-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { StrayReport } from '@/data/admin';
import type { Rescue } from '@/data/rescues';
import {
  useAdoptionApplicationsQuery,
  useRescuesQuery,
  useResetPrototypeMutation,
  useSheltersQuery,
  useStrayReportsQuery,
} from '@/lib/admin-queries';
import { getAdoptionApplications, getRescues, getShelters, getStrayReports } from '@/lib/api';

type AdminTab = 'adoptions' | 'reports' | 'rescues';

export const Route = createFileRoute('/admin')({
  loader: async () => {
    const [rescues, shelters, adoptions, reports] = await Promise.all([
      getRescues(),
      getShelters(),
      getAdoptionApplications(),
      getStrayReports(),
    ]);
    return { rescues, shelters, adoptions, reports };
  },
  head: () =>
    pageHead(
      'Admin Dashboard — StrayAssist',
      'Review adoption inquiries and stray rescue reports, and manage rescue profiles.',
    ),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const loaderData = Route.useLoaderData();
  const { data: rescues = loaderData.rescues } = useRescuesQuery({}, loaderData.rescues);
  const { data: shelters = loaderData.shelters } = useSheltersQuery(loaderData.shelters);
  const { data: adoptions = loaderData.adoptions } = useAdoptionApplicationsQuery();
  const { data: reports = loaderData.reports } = useStrayReportsQuery();
  const resetPrototype = useResetPrototypeMutation();

  const [activeTab, setActiveTab] = useState<AdminTab>('adoptions');
  const [rescueDialogOpen, setRescueDialogOpen] = useState(false);
  const [editingRescue, setEditingRescue] = useState<Rescue | null>(null);
  const [rescueDraft, setRescueDraft] = useState<RescueDraft | null>(null);

  const stats = useMemo(() => {
    const pendingAdoptions = adoptions.filter((a) => a.status === 'Submitted').length;
    const pendingReports = reports.filter((r) => r.status === 'New').length;
    const availableRescues = rescues.filter((r) => r.status === 'Available').length;
    const approvedTotal =
      adoptions.filter((a) => a.status === 'Approved').length +
      reports.filter((r) => r.status === 'Approved').length;
    return {
      pendingAdoptions,
      pendingReports,
      availableRescues,
      approvedTotal,
    };
  }, [adoptions, reports, rescues]);

  const handleOpenCreateRescue = () => {
    setEditingRescue(null);
    setRescueDraft(null);
    setRescueDialogOpen(true);
  };

  const handleOpenEditRescue = (rescue: Rescue) => {
    setRescueDraft(null);
    setEditingRescue(rescue);
    setRescueDialogOpen(true);
  };

  const handleCreateRescueFromReport = (report: StrayReport) => {
    setEditingRescue(null);
    setRescueDraft({
      type: report.animalType === 'Cat' ? 'Cat' : 'Dog',
      status: 'Available',
      shelter: report.locationText.toLowerCase().includes('tanauan') ? 'tanauan' : 'talisay',
      personality: `${report.details} (Rescued near ${report.locationText}).`,
    });
    setActiveTab('rescues');
    setRescueDialogOpen(true);
  };

  const handleResetDemo = () => {
    resetPrototype.mutate(undefined, {
      onSuccess: () => {
        toast.success('Prototype data restored to defaults.');
      },
    });
  };

  return (
    <SiteLayout>
      <section className='border-b border-border bg-surface-soft'>
        <Container className='py-10 md:py-12'>
          <div className='flex flex-col gap-5 md:flex-row md:items-end md:justify-between'>
            <div>
              <div className='flex flex-wrap items-center gap-2.5'>
                <p className='text-[13px] font-semibold uppercase tracking-[0.12em] text-plum'>
                  Admin Dashboard
                </p>
                <Badge variant='secondary'>Prototype · Local state</Badge>
              </div>
              <h1 className='mt-2 text-3xl font-bold tracking-[-0.035em] text-foreground md:text-[42px]'>
                Shelter &amp; Inquiry Management
              </h1>
              <p className='mt-2 max-w-2xl text-[15px] leading-6 text-muted-foreground'>
                Approve or decline incoming adoption inquiries and stray reports, and post, edit, or
                remove animal profiles on the rescues page.
              </p>
            </div>

            <div className='flex flex-wrap items-center gap-2.5'>
              <SiteButton
                variant='secondary'
                size='md'
                onClick={handleResetDemo}
                disabled={resetPrototype.isPending}
              >
                <RotateCcw className='size-4' />
                Reset demo data
              </SiteButton>
              <Link to='/rescues' className={siteButtonClasses('primary', 'md')}>
                View Rescues Page
                <ExternalLink className='size-4' />
              </Link>
            </div>
          </div>

          <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Card className='border-border shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  Pending Adoptions
                </CardTitle>
                <ClipboardCheck className='size-4 text-plum' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-foreground'>{stats.pendingAdoptions}</div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {adoptions.length} total applications
                </p>
              </CardContent>
            </Card>

            <Card className='border-border shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  Pending Reports
                </CardTitle>
                <ShieldAlert className='size-4 text-plum' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-foreground'>{stats.pendingReports}</div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {reports.length} total stray reports
                </p>
              </CardContent>
            </Card>

            <Card className='border-border shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  Available Rescues
                </CardTitle>
                <PawPrint className='size-4 text-plum' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-foreground'>{stats.availableRescues}</div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {rescues.length} total rescue profiles
                </p>
              </CardContent>
            </Card>

            <Card className='border-border shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  Approved Inquiries
                </CardTitle>
                <CheckCircle2 className='size-4 text-success-text' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-foreground'>{stats.approvedTotal}</div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Adoptions &amp; reports approved
                </p>
              </CardContent>
            </Card>
          </div>
        </Container>
      </section>

      <Container className='py-10 md:py-12'>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as AdminTab)}>
          <TabsList className='h-auto flex-wrap justify-start gap-1 rounded-xl bg-secondary p-1.5'>
            <TabsTrigger value='adoptions' className='gap-2 rounded-lg px-4 py-2'>
              Adoption Inquiries
              {stats.pendingAdoptions > 0 && (
                <Badge variant='secondary' className='bg-accent text-plum'>
                  {stats.pendingAdoptions}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value='reports' className='gap-2 rounded-lg px-4 py-2'>
              Rescue Reports
              {stats.pendingReports > 0 && (
                <Badge variant='secondary' className='bg-accent text-plum'>
                  {stats.pendingReports}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value='rescues' className='gap-2 rounded-lg px-4 py-2'>
              Rescue Profiles
              <Badge variant='secondary'>{rescues.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value='adoptions' className='mt-6'>
            <AdoptionInquiriesTab applications={adoptions} rescues={rescues} />
          </TabsContent>

          <TabsContent value='reports' className='mt-6'>
            <StrayReportsTab
              reports={reports}
              onCreateRescueFromReport={handleCreateRescueFromReport}
            />
          </TabsContent>

          <TabsContent value='rescues' className='mt-6'>
            <RescueProfilesTab
              rescues={rescues}
              shelters={shelters}
              dialogOpen={rescueDialogOpen}
              onDialogOpenChange={setRescueDialogOpen}
              editingRescue={editingRescue}
              onEditRescue={handleOpenEditRescue}
              onStartCreate={handleOpenCreateRescue}
              initialDraft={rescueDraft}
            />
          </TabsContent>
        </Tabs>
      </Container>
    </SiteLayout>
  );
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '@/components/site/navbar';
import { Toaster } from '@/components/ui/sonner';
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
} from '@/lib/api';
import { Route as AdminRoute } from '@/routes/admin';

function renderWithTestRouter(initialPath: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  const rootRoute = createRootRoute({
    component: () => (
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <Toaster />
      </QueryClientProvider>
    ),
  });

  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => <Navbar />,
  });

  const donateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/donate',
    component: () => <div>Donate</div>,
  });

  const rescuesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rescues',
    component: () => <div>Rescues</div>,
  });

  const rescueSlugRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rescues/$slug',
    component: () => <div>Rescue Detail</div>,
  });

  const AdminComponent = AdminRoute.options.component!;
  const adminRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/admin',
    loader: async () => {
      const [rescues, shelters, adoptions, reports] = await Promise.all([
        getRescues(),
        getShelters(),
        getAdoptionApplications(),
        getStrayReports(),
      ]);
      return { rescues, shelters, adoptions, reports };
    },
    component: AdminComponent,
  });

  // Expose loaderData via useLoaderData by wiring AdminDashboard through AdminRoute or rendering directly
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      homeRoute,
      donateRoute,
      rescuesRoute,
      rescueSlugRoute,
      adminRoute,
    ]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  return {
    router,
    ...render(<RouterProvider router={router} />),
  };
}

describe('Admin dashboard prototype', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await resetAdminPrototypeData();
    // Mock fetch so tests never attempt real HTTP calls during fallback checks.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('approves and rejects adoption inquiries and stray reports via prototype API', async () => {
    const adoptions = await getAdoptionApplications();
    const firstAdoption = adoptions[0]!;
    expect(firstAdoption.status).toBe('Submitted');

    const approvedAdoption = await updateAdoptionApplicationStatus(firstAdoption.id, 'Approved');
    expect(approvedAdoption.status).toBe('Approved');

    const reports = await getStrayReports();
    const firstReport = reports[0]!;
    expect(firstReport.status).toBe('New');

    const rejectedReport = await updateStrayReportStatus(firstReport.id, 'Rejected');
    expect(rejectedReport.status).toBe('Rejected');
  });

  it('posts, edits, and deletes rescue profiles and reflects changes in getRescues', async () => {
    const created = await createRescue({
      name: 'Peanut',
      type: 'Dog',
      age: '1 year',
      gender: 'Female',
      shelter: 'talisay',
      personality: 'Cheerful and loves morning walks along the lake.',
      goodWith: ['Children', 'Other dogs'],
      status: 'Available',
      photos: [],
    });

    expect(created.slug).toBe('peanut');
    const afterCreate = await getRescues();
    expect(afterCreate.some((r) => r.slug === 'peanut')).toBe(true);

    const updated = await updateRescue('peanut', {
      name: 'Peanut Butter',
      type: 'Dog',
      age: '2 years',
      gender: 'Female',
      shelter: 'tanauan',
      personality: 'Gentle, house-trained, and great on a leash.',
      goodWith: ['Adults'],
      status: 'Pending',
      photos: [],
    });

    expect(updated.name).toBe('Peanut Butter');
    expect(updated.status).toBe('Pending');

    await deleteRescue('peanut');
    const afterDelete = await getRescues();
    expect(afterDelete.some((r) => r.slug === 'peanut')).toBe(false);
  });

  it('renders an Admin button beside Donate in the navbar', async () => {
    renderWithTestRouter('/');

    const nav = await screen.findByRole('navigation', { name: 'Main' });
    const donateLink = within(nav).getByRole('link', { name: /donate/i });
    const adminLink = within(nav).getByRole('link', { name: /admin/i });

    expect(donateLink).toHaveAttribute('href', '/donate');
    expect(adminLink).toHaveAttribute('href', '/admin');
  });

  it('lets admins approve inquiries, approve reports, and post/delete rescues in the UI', async () => {
    renderWithTestRouter('/admin');

    // Adoption Inquiries tab is active by default
    expect(await screen.findByText('Marco Reyes')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Approve Marco Reyes' }));
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Approve Marco Reyes' })).not.toBeInTheDocument();
    });

    // Switch to Rescue Reports tab
    const reportsTab = screen.getByRole('tab', { name: /rescue reports/i });
    fireEvent.mouseDown(reportsTab);
    fireEvent.click(reportsTab);
    expect(await screen.findByText('Public market, Talisay')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Approve report from Ana Cruz' }));
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Approve report from Ana Cruz' }),
      ).not.toBeInTheDocument();
    });

    // Switch to Rescue Profiles tab and post a new rescue
    const rescuesTab = screen.getByRole('tab', { name: /rescue profiles/i });
    fireEvent.mouseDown(rescuesTab);
    fireEvent.click(rescuesTab);
    fireEvent.click(await screen.findByRole('button', { name: /post rescue profile/i }));

    fireEvent.change(screen.getByLabelText(/animal name/i), { target: { value: 'Kiko' } });
    fireEvent.change(screen.getByLabelText(/^age/i), { target: { value: '8 months' } });
    fireEvent.change(screen.getByLabelText(/personality & story/i), {
      target: { value: 'Playful puppy who loves chasing tennis balls and naps.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /^post rescue profile$/i }));

    await waitFor(() => {
      expect(screen.getByText('Kiko')).toBeInTheDocument();
    });

    // Delete the newly posted rescue profile
    fireEvent.click(screen.getByRole('button', { name: 'Delete Kiko' }));
    fireEvent.click(await screen.findByRole('button', { name: /delete profile/i }));

    await waitFor(() => {
      expect(screen.queryByText('Kiko')).not.toBeInTheDocument();
    });
  });
});

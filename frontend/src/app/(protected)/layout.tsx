import { getSession } from "@/src/services/auth";
import { redirect } from "next/navigation";
import { AppShellLayout } from "@/src/components/layout/AppShellLayout";
import { HydrationBoundary } from "@tanstack/react-query";
import { authKeys } from "@/src/services/keys";
import { createServerQueryClient } from "@/src/config/query";
import { prefetchDashboardPage } from "@/src/features/dashboard/server/prefetchDashboardPage";

export const instant = false;

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/auth/login");
  }

  const queryClient = createServerQueryClient();
  queryClient.setQueryData(authKeys.me(), session);
  const state = await prefetchDashboardPage("shell", queryClient);

  return (
    <HydrationBoundary state={state}>
      <AppShellLayout
        userEmail={session.user.email}
        currentDate={new Date().toISOString()}
      >
        {children}
      </AppShellLayout>
    </HydrationBoundary>
  );
}

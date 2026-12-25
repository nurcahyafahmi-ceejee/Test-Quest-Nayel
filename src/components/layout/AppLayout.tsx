import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { useRequestNotifications } from "@/hooks/use-request-notifications";

export function AppLayout() {
  useRequestNotifications();
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="container py-6 pb-16 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

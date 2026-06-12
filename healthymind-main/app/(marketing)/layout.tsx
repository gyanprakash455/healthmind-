import { MarketingFooter } from "@/components/marketing/footer";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { LoginGate } from "@/components/ui/login-gate";
import { LoginModalProvider } from "@/components/ui/login-modal-context";
import { ClientBackground } from "@/components/ui/client-background";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <LoginModalProvider>
      <MarketingNavbar />
      <main className="relative">
        <ClientBackground />
        {children}
      </main>
      <MarketingFooter />
      {/* Login modal – opens on Sign In click or after 1 min for unauthenticated users */}
      <LoginGate />
    </LoginModalProvider>
  );
}

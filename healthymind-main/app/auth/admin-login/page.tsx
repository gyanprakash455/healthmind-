import { AdminAuthForm } from "@/components/forms/admin-auth-form";
import { signInAction } from "@/lib/auth/actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-[100dvh] overflow-x-hidden bg-slate-950">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614064641913-6b20ceb4f53d?q=80&w=2000&auto=format&fit=crop')] mix-blend-overlay opacity-[0.15] bg-cover bg-center grayscale" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
        
        {/* Deep red/purple ambient glow */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-red-900/20 blur-[150px] mix-blend-screen animate-pulse duration-10000" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-indigo-900/20 blur-[150px] mix-blend-screen animate-pulse duration-[12000ms] delay-1000" />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]" />
      </div>

      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-8 sm:p-12">
        <div className="w-full max-w-md mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <Link href="/auth/sign-in" className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors group">
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Return to user portal
          </Link>
        </div>
        
        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-700 delay-150">
          <AdminAuthForm action={signInAction} />
        </div>
      </div>
    </div>
  );
}

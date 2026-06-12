"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef } from "react";
import { 
  ArrowRight, 
  Menu, 
  Sparkles, 
  X, 
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLoginModal } from "@/components/ui/login-modal-context";
import { MEGA_MENUS } from "@/lib/navigation/marketing";

export function MarketingNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { openLoginModal } = useLoginModal();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (menu: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 h-[var(--navbar-height)] flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="size-10 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              <Sparkles className="size-5" />
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900 dark:text-white">MindCampus</span>
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {Object.entries(MEGA_MENUS).map(([key, menu]) => (
              <div 
                key={key} 
                className="relative"
                onMouseEnter={() => handleMouseEnter(key)}
                onMouseLeave={handleMouseLeave}
              >
                <button className={cn(
                  "flex items-center gap-1.5 px-4 py-2 text-sm font-bold transition-colors rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900",
                  activeMenu === key ? "text-indigo-600 bg-slate-50 dark:bg-slate-900" : "text-slate-600 dark:text-slate-400"
                )}>
                  {menu.label}
                  <ChevronDown className={cn("size-3.5 transition-transform", activeMenu === key && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {activeMenu === key && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-full left-0 mt-2 w-[480px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl rounded-[1.5rem] overflow-hidden p-4"
                    >
                      <div className="grid grid-cols-1 gap-1">
                        {menu.items.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href as any}
                            className="flex items-start gap-4 p-3 rounded-xl hover:bg-indigo-50 dark:hover:bg-slate-800 group transition-colors"
                          >
                            <div className="size-10 rounded-lg bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-colors shadow-sm">
                              {item.icon}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">{item.label}</div>
                              <div className="text-xs text-slate-500 font-medium leading-relaxed">{item.description}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl flex items-center justify-between group cursor-pointer border border-transparent hover:border-slate-100 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white">
                            <ArrowRight className="size-4" />
                          </div>
                          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest">Talk to an enterprise architect</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            <Link 
              href="/pricing" 
              className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition-colors"
            >
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            className="hidden md:flex font-bold text-slate-600 dark:text-slate-400 h-10 px-6 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900"
            asChild
          >
            <Link href="/auth/sign-in">Sign In</Link>
          </Button>
          <Button 
            className="executive-button bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 group"
            onClick={() => window.location.href = '/for-universities/request-quote'}
          >
            Schedule Demo
            <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
          </Button>
          
          <button
            className="xl:hidden size-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 overflow-hidden"
          >
            <div className="p-4 space-y-6">
              {Object.entries(MEGA_MENUS).map(([key, menu]) => (
                <div key={key}>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-2">{menu.label}</div>
                  <div className="grid gap-2">
                    {menu.items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href as any}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900"
                      >
                        <div className="text-indigo-600">{item.icon}</div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid gap-2">
                <Button variant="outline" className="w-full h-12 rounded-xl font-bold" asChild>
                  <Link href="/auth/sign-in">Sign In</Link>
                </Button>
                <Button className="w-full h-12 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white">Schedule Demo</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

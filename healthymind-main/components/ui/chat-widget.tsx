"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { ChatWindow } from "@/components/chat/chat-window";
import { Button } from "@/components/ui/button";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[calc(100vw-2rem)] sm:w-[400px] origin-bottom-right"
          >
            <ChatWindow className="h-[550px] shadow-[var(--shadow)]" />
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="size-16 rounded-full p-0 shadow-[var(--shadow)]"
      >
        {isOpen ? <X className="size-6" /> : <MessageCircle className="size-6 text-white" />}
      </Button>
    </div>
  );
}

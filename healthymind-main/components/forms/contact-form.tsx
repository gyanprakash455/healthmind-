"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { contactSchema } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Values = z.infer<typeof contactSchema>;

export function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitSuccessful }
  } = useForm<Values>({
    resolver: zodResolver(contactSchema)
  });

  const onSubmit = handleSubmit(() => undefined);

  return (
    <form onSubmit={onSubmit} className="surface rounded-[32px] border border-[var(--border)] p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Input placeholder="Institution name" {...register("institutionName")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.institutionName?.message}</p>
        </div>
        <div>
          <Input placeholder="Contact name" {...register("contactName")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.contactName?.message}</p>
        </div>
        <div>
          <Input type="email" placeholder="Work email" {...register("email")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.email?.message}</p>
        </div>
        <div>
          <Input placeholder="Role" {...register("role")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.role?.message}</p>
        </div>
        <div className="md:col-span-2">
          <Input placeholder="Approximate student count" {...register("studentCount")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.studentCount?.message}</p>
        </div>
        <div className="md:col-span-2">
          <Textarea placeholder="Tell us about your campus support goals" {...register("message")} />
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.message?.message}</p>
        </div>
      </div>
      <Button className="mt-6">Book a demo</Button>
      {isSubmitSuccessful ? <p className="mt-4 text-sm text-[var(--success)]">Thanks. Your demo request is ready to be connected to a backend handler.</p> : null}
    </form>
  );
}

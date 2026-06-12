import { z } from "zod";

export const demoEmailIndicators = [
  "example",
  "test",
  "demo",
  "fake",
  "localhost",
  "mailinator",
  "tempmail",
  "10minutemail",
  "dispostable",
  "disposable",
  "no-reply",
  "noreply",
  "guerrillamail",
  "throwaway",
  "yopmail",
  "sharklasers",
  "trashmail",
  "maildrop",
  "temp-mail",
  "getnada",
  "mohmal",
];

/** Well-known email providers that are definitely valid */
const knownValidDomains = [
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.in",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "protonmail.com",
  "proton.me",
  "aol.com",
  "zoho.com",
  "mail.com",
  "gmx.com",
  "rediffmail.com",
  "yandex.com",
];

/** Major consumer inboxes: skip flaky DNS checks on sign-in; allow roster rows when a school domain is also set. */
export function isConsumerEmailDomain(domain: string): boolean {
  const d = (domain || "").trim().toLowerCase();
  return knownValidDomains.some((k) => k === d);
}

function normalizeEmailInput(value: unknown) {
  if (typeof value !== "string") return value;
  return value.trim().toLowerCase();
}

function normalizeTextInput(value: unknown) {
  if (typeof value !== "string") return value;
  return value.trim();
}

export function isRealEmail(email: string) {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  try {
    const parts = lower.split("@");
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    // Reject obvious placeholders or demo addresses
    if (!local || !domain) return false;

    // Reject if local part is too short (e.g. "a@gmail.com")
    if (local.length < 3) return false;

    // Relaxed for university IDs (e.g. 12345@university.edu)
    // if (/^\d+$/.test(local)) return false;

    // Reject demo/disposable email indicators anywhere in the address
    if (demoEmailIndicators.some((ind) => lower.includes(ind))) return false;

    // Reject reserved/testing TLDs
    if (domain.endsWith(".test") || domain.endsWith(".example") || domain.endsWith(".invalid") || domain === "example") return false;

    // Domain must have at least one dot and a TLD of 2+ chars (e.g. "gmail.com")
    const domainParts = domain.split(".");
    if (domainParts.length < 2) return false;
    const tld = domainParts[domainParts.length - 1];
    if (tld.length < 2) return false;

    return true;
  } catch (e) {
    return false;
  }
}

export function getZodErrorMessage(error: z.ZodError) {
  return error.issues.map((issue) => issue.message).join(". ");
}

const realEmailSchema = z
  .preprocess(normalizeEmailInput, z.string().email())
  .refine((email) => isRealEmail(String(email)), {
    message: "Please provide a real email address; demo or disposable addresses are not allowed.",
  });

/** Lenient schema for sign-in: only validates email format, not domain validity.
 *  CSV-provisioned university students already exist in the DB,
 *  so blocking them with strict domain/disposable checks is wrong. */
const signInEmailSchema = z.preprocess(
  normalizeEmailInput,
  z.string().email("Please enter a valid email address.")
);

const signInRoleSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  },
  z.enum(["student", "counselor", "admin"], {
    required_error: "Please select a role.",
    invalid_type_error: "Please select a role.",
  })
);

const signUpRoleSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  },
  z.enum(["student", "counselor"], {
    required_error: "Please select a role.",
    invalid_type_error: "Please select a role.",
  })
);

export const signInSchema = z.object({
  email: signInEmailSchema,
  password: z.string().min(1),
  role: signInRoleSchema,
});

export const signUpSchema = z.object({
  name: z.preprocess(normalizeTextInput, z.string().min(2)),
  email: realEmailSchema,
  password: z.string().min(8),
  role: signUpRoleSchema,
});

export const contactSchema = z.object({
  institutionName: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  role: z.string().min(2),
  studentCount: z.string().min(1),
  message: z.string().min(10)
});

export const moodSchema = z.object({
  mood: z.coerce.number().min(1).max(5),
  label: z.string().min(2),
  note: z.string().max(300).optional().or(z.literal("")),
  tags: z.array(z.string()).optional().default([])
});

export const journalSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(20),
  tags: z.array(z.string()).default([])
});

export const supportRequestSchema = z.object({
  issue_type: z.string().min(3),
  urgency: z.enum(["low", "medium", "high", "urgent"]),
  preferred_time: z.string().optional(),
  notes: z.string().min(10)
});

export const onboardingSchema = z.object({
  concern: z.string().min(2),
  preferences: z.array(z.string()).min(1),
  emergencyContact: z.string().optional()
});

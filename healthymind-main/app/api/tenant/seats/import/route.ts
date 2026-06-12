import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isConsumerEmailDomain, isRealEmail } from '@/lib/validation';

// Validate password strength (minimum 8 chars, at least one number or special char)
function isValidPassword(password: string): { valid: boolean; reason?: string } {
  if (!password) return { valid: false, reason: 'Password is required' };
  if (password.length < 8) return { valid: false, reason: 'Password must be at least 8 characters' };
  if (!/[^a-zA-Z]/.test(password)) return { valid: false, reason: 'Password must contain numbers or special characters' };
  return { valid: true };
}

// Generate a unique student ID if not provided
function generateStudentId(email: string, index: number): string {
  const timestamp = Date.now();
  const emailPrefix = email.split('@')[0].substring(0, 3).toUpperCase();
  return `STU-${emailPrefix}-${timestamp}-${index}`;
}

type CsvRow = {
  full_name: string;
  email: string;
  password: string;
  student_id?: string;
  department?: string;
  year?: string;
  counselor?: string;
};

type FailedRow = CsvRow & {
  rowNumber: number;
  reasons: string[];
};

function normalizeDomain(value: string) {
  return value.trim().toLowerCase().replace(/^@/, "");
}

function splitCsvLine(line: string) {
  return line.split(",").map((segment) => segment.trim().replace(/^"|"$/g, ""));
}

function parseCsv(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { headers: [] as string[], rows: [] as CsvRow[] };
  }

  const headers = splitCsvLine(lines[0]).map((header) => header.toLowerCase().replace(/\s+/g, "_"));
  const rows: CsvRow[] = [];

  for (let index = 1; index < lines.length; index += 1) {
    const values = splitCsvLine(lines[index]);
    const record: Record<string, string> = {};
    headers.forEach((header, headerIndex) => {
      record[header] = values[headerIndex] ?? "";
    });

    rows.push({
      full_name: record.full_name?.trim() ?? "",
      email: record.email?.trim().toLowerCase() ?? "",
      password: record.password?.trim() ?? "",
      student_id: record.student_id?.trim() || undefined,
      department: record.department?.trim() || undefined,
      year: record.year?.trim() || undefined,
      counselor: record.counselor?.trim() || undefined,
    });
  }

  return { headers, rows };
}

function buildErrorCsv(rows: FailedRow[]) {
  const lines = ["row_number,full_name,email,student_id,password,department,year,counselor,reasons"];
  for (const row of rows) {
    lines.push([
      row.rowNumber,
      row.full_name,
      row.email,
      row.student_id,
      row.password ?? "",
      row.department ?? "",
      row.year ?? "",
      row.counselor ?? "",
      row.reasons.join("; "),
    ].map((value) => {
      const text = String(value);
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    }).join(","));
  }
  return lines.join("\n");
}

async function findAuthUserByEmail(admin: ReturnType<typeof createSupabaseAdminClient>, email: string) {
  const targetEmail = email.trim().toLowerCase();
  let page = 1;

  while (page <= 10) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) {
      throw error;
    }

    const match = data.users.find((user) => user.email?.toLowerCase() === targetEmail);
    if (match) {
      return match;
    }

    if (!data.users.length || data.users.length < 100) {
      break;
    }

    page += 1;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    const admin = createSupabaseAdminClient();
    
    // 1. Authoritative Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // 2. Fetch User Profile to get Institution ID and Role
    const { data: profile } = await supabase
      .from('profiles')
      .select('institution_id, role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin' || !profile.institution_id) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // 3. Extract CSV File and onboarding context
    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) return NextResponse.json({ error: 'No CSV file provided' }, { status: 400 });

    const seatLimitInput = Number(formData.get('seatLimit') ?? 0);
    const providedDomains = String(formData.get('allowedDomains') ?? '')
      .split(',')
      .map(normalizeDomain)
      .filter(Boolean);
    const origin = new URL(request.url).origin;

    const text = await file.text();
    const parsed = parseCsv(text);

    const requiredHeaders = ['full_name', 'email', 'password'];
    const missingHeaders = requiredHeaders.filter((header) => !parsed.headers.includes(header));
    if (missingHeaders.length > 0) {
      return NextResponse.json({
        error: `Missing required column(s): ${missingHeaders.join(', ')}`,
        errorCsv: '',
        stats: { success: 0, skipped: 0, failed: parsed.rows.length },
      }, { status: 400 });
    }

    const domainsFromTenant = await admin
      .from('tenant_domains')
      .select('domain')
      .eq('tenant_id', profile.institution_id)
      .eq('verified', true);

    const resolvedDomains = Array.from(new Set([
      ...providedDomains,
      ...(domainsFromTenant.data?.map((entry: { domain: string }) => normalizeDomain(entry.domain)) ?? []),
    ].filter(Boolean)));

    // 4. Verify Seat Capacity
    const { data: contract } = await supabase
      .from('tenant_contracts')
      .select('id, total_seats, active_seats, contract_end')
      .eq('institution_id', profile.institution_id)
      .maybeSingle();

    let activeContract = contract;
    if (!activeContract) {
      const seatLimit = seatLimitInput > 0 ? seatLimitInput : Math.max(parsed.rows.length, 1);
      const contractEnd = new Date();
      contractEnd.setFullYear(contractEnd.getFullYear() + 1);

      const { data: createdContract, error: contractError } = await admin
        .from('tenant_contracts')
        .insert({
          institution_id: profile.institution_id,
          total_seats: seatLimit,
          active_seats: 0,
          contract_start: new Date().toISOString(),
          contract_end: contractEnd.toISOString(),
        })
        .select('id, total_seats, active_seats, contract_end')
        .single();

      if (contractError || !createdContract) {
        return NextResponse.json({ error: 'Unable to initialize tenant contract.' }, { status: 500 });
      }

      activeContract = createdContract;
    }

    const availableSeats = activeContract.total_seats - activeContract.active_seats;

    // 5. Validate and provision roster rows.
    const seenEmails = new Set<string>();
    const seenStudentIds = new Set<string>();
    const failedRows: FailedRow[] = [];
    const validRows: CsvRow[] = [];
    let duplicateCount = 0;
    let domainRejected = 0;

    for (let index = 0; index < parsed.rows.length; index += 1) {
      const row = parsed.rows[index];
      const rowNumber = index + 2;
      const reasons: string[] = [];

      if (!row.full_name) reasons.push('Missing full name');
      if (!row.email || !isRealEmail(row.email)) reasons.push('Invalid email');
      if (!row.password) reasons.push('Missing password');

      // Validate password if provided
      if (row.password) {
        const passwordCheck = isValidPassword(row.password);
        if (!passwordCheck.valid) {
          reasons.push(`Invalid password: ${passwordCheck.reason}`);
        }
      }

      // Auto-generate student_id if not provided
      if (!row.student_id) {
        row.student_id = generateStudentId(row.email, index);
      }

      const emailDomain = row.email.split('@')[1] ?? '';
      const domainAllowed = resolvedDomains.length === 0
        ? true
        : isConsumerEmailDomain(emailDomain)
        || resolvedDomains.some((domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`) || emailDomain.endsWith(domain));
      if (!domainAllowed) {
        reasons.push('Use an approved institutional email domain');
        domainRejected += 1;
      }

      if (seenEmails.has(row.email)) {
        reasons.push('Duplicate email in file');
        duplicateCount += 1;
      }
      if (seenStudentIds.has(row.student_id)) {
        reasons.push('Duplicate student ID in file');
        duplicateCount += 1;
      }

      if (reasons.length > 0) {
        failedRows.push({ ...row, rowNumber, reasons });
        continue;
      }

      seenEmails.add(row.email);
      seenStudentIds.add(row.student_id);
      validRows.push(row);
    }

    const overflowCount = Math.max(validRows.length - availableSeats, 0);
    if (overflowCount > 0) {
      const overflowRows = validRows.splice(availableSeats);
      overflowRows.forEach((row, offset) => {
        failedRows.push({
          ...row,
          rowNumber: parsed.rows.length - overflowRows.length + offset + 2,
          reasons: ['Seat limit overflow'],
        });
      });
    }

    if (validRows.length === 0) {
      return NextResponse.json({
        error: 'No valid roster rows could be provisioned.',
        errorCsv: buildErrorCsv(failedRows),
        stats: {
          success: 0,
          skipped: 0,
          failed: failedRows.length,
          duplicateCount,
          domainRejected,
        },
      }, { status: 400 });
    }

    const results = { success: 0, skipped: failedRows.length, failed: failedRows.length };
    const onboardingLinks: string[] = [];
    const provisionedSeatIds: string[] = [];

    for (const row of validRows) {
      let authUserId: string;
      let onboardingLink: string;

      // Create user with password (password is now required)
      const userMetadata = {
        full_name: row.full_name,
        student_id: row.student_id,
        institution_id: profile.institution_id,
        access_source: 'university_license',
      };

      const { data: createData, error: createError } = await admin.auth.admin.createUser({
        email: row.email,
        password: row.password,
        email_confirm: true, // Confirm email automatically so student can login immediately
        user_metadata: userMetadata,
      });

      if (createError || !createData?.user) {
        const existingUser = await findAuthUserByEmail(admin, row.email);
        if (!existingUser) {
          failedRows.push({ ...row, rowNumber: failedRows.length + validRows.length + 2, reasons: [`Failed to create user: ${createError?.message || 'Unknown error'}`] });
          continue;
        }

        const { data: updatedUser, error: updateError } = await admin.auth.admin.updateUserById(existingUser.id, {
          password: row.password,
          email_confirm: true,
          user_metadata: userMetadata,
        });

        if (updateError || !updatedUser?.user) {
          failedRows.push({ ...row, rowNumber: failedRows.length + validRows.length + 2, reasons: [`Failed to update user password: ${updateError?.message || createError?.message || 'Unknown error'}`] });
          continue;
        }

        authUserId = updatedUser.user.id;
      } else {
        authUserId = createData.user.id;
      }

      // For password-based login, provide direct sign-in link
      onboardingLink = `${origin}/auth/sign-in?email=${encodeURIComponent(row.email)}&role=student&access_source=university`;

      const { error: profileError } = await admin.from('profiles').upsert({
        id: authUserId,
        institution_id: profile.institution_id,
        full_name: row.full_name,
        role: 'student',
        auth_provider: 'email',
        email: row.email,
        student_id: row.student_id,
        department: row.department ?? null,
        year: row.year ?? null,
        counselor_name: row.counselor ?? null,
        current_plan: 'university',
        entitlement_source: 'university',
      }, { onConflict: 'id' });

      if (profileError) {
        failedRows.push({ ...row, rowNumber: failedRows.length + validRows.length + 2, reasons: ['Failed to create profile'] });
        continue;
      }

      const { data: seatRecord, error: seatError } = await admin
        .from('seat_inventory')
        .upsert({
          tenant_contract_id: activeContract.id,
          user_id: authUserId,
          state: 'assigned',
          assigned_at: new Date().toISOString(),
          expires_at: activeContract.contract_end,
        }, { onConflict: 'tenant_contract_id,user_id' })
        .select('id')
        .single();

      if (seatError || !seatRecord) {
        failedRows.push({ ...row, rowNumber: failedRows.length + validRows.length + 2, reasons: ['Failed to assign seat'] });
        continue;
      }

      await admin.from('seat_assignments').upsert({
        tenant_contract_id: activeContract.id,
        assigned_user_id: authUserId,
        assigned_at: new Date().toISOString(),
        active: true,
      }, { onConflict: 'assigned_user_id' });

      await admin.from('seat_events').insert({
        seat_id: seatRecord.id,
        action: 'provisioned',
      });

      await admin.from('audit_logs').insert({
        institution_id: profile.institution_id,
        actor_id: user.id,
        action: 'student_provisioned',
        entity_type: 'profile',
        entity_id: authUserId,
        metadata: {
          email: row.email,
          student_id: row.student_id,
          department: row.department ?? null,
          year: row.year ?? null,
          counselor: row.counselor ?? null,
          access_source: 'university_license',
        },
      });

      onboardingLinks.push(onboardingLink);
      provisionedSeatIds.push(seatRecord.id);
      results.success++;
    }

    // 6. Update Contract usage and domain mappings.
    if (results.success > 0) {
      await admin
        .from('tenant_contracts')
        .update({ active_seats: activeContract.active_seats + results.success })
        .eq('id', activeContract.id);

      if (providedDomains.length > 0) {
        await admin.from('tenant_domains').upsert(
          providedDomains.map((domain) => ({
            tenant_id: profile.institution_id,
            domain,
            verified: true,
            auto_provision: true,
            sso_enforced: true,
          })),
          { onConflict: 'domain' }
        );
      }
    }

    const errorCsv = failedRows.length > 0 ? buildErrorCsv(failedRows) : '';

    return NextResponse.json({ 
      success: true, 
      message: `Provisioning complete. ${results.success} seats assigned, ${failedRows.length} rows flagged.`,
      stats: {
        success: results.success,
        skipped: results.skipped,
        failed: failedRows.length,
        duplicateCount,
        domainRejected,
        availableSeats,
      },
      onboardingLinks,
      errorCsv,
    });

  } catch (error) {
    console.error('Provisioning Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

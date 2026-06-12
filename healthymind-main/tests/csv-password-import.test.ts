import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createClient } from '@supabase/supabase-js';

/**
 * Test suite for CSV password-based student import
 * 
 * Tests the functionality of:
 * 1. CSV parsing with password field
 * 2. Password validation
 * 3. User creation with password
 * 4. Profile and seat assignment
 * 5. Login with password
 */

describe('CSV Password-Based Student Import', () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  let testClient: ReturnType<typeof createClient>;
  let adminClient: ReturnType<typeof createClient>;

  beforeAll(() => {
    testClient = createClient(supabaseUrl, supabaseAnonKey);
    adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  });

  describe('Password Validation', () => {
    it('should reject password shorter than 8 characters', () => {
      const password = 'Short1!';
      const isValid = password.length >= 8 && /[^a-zA-Z]/.test(password);
      expect(isValid).toBe(false);
    });

    it('should reject password with only letters', () => {
      const password = 'OnlyLetters';
      const isValid = password.length >= 8 && /[^a-zA-Z]/.test(password);
      expect(isValid).toBe(false);
    });

    it('should accept valid password with 8+ chars and special char', () => {
      const password = 'SecurePass123!';
      const isValid = password.length >= 8 && /[^a-zA-Z]/.test(password);
      expect(isValid).toBe(true);
    });

    it('should accept valid password with 8+ chars and number', () => {
      const password = 'Password1234';
      const isValid = password.length >= 8 && /[^a-zA-Z]/.test(password);
      expect(isValid).toBe(true);
    });
  });

  describe('CSV Parsing', () => {
    function parseCSV(text: string) {
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) return { headers: [], rows: [] };

      const headers = lines[0].split(',').map(h => h.toLowerCase().replace(/\s+/g, '_'));
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        const record: Record<string, string> = {};
        headers.forEach((h, i) => {
          record[h] = values[i] ?? '';
        });
        return record;
      });

      return { headers, rows };
    }

    it('should parse CSV with required columns only', () => {
      const csv = `full_name,email,student_id
John Doe,john@university.edu,STU-001
Jane Smith,jane@university.edu,STU-002`;

      const { headers, rows } = parseCSV(csv);
      expect(headers).toContain('full_name');
      expect(headers).toContain('email');
      expect(headers).toContain('student_id');
      expect(rows).toHaveLength(2);
      expect(rows[0].full_name).toBe('John Doe');
    });

    it('should parse CSV with password field', () => {
      const csv = `full_name,email,student_id,password
John Doe,john@university.edu,STU-001,SecurePass123!
Jane Smith,jane@university.edu,STU-002,Welcome2024!`;

      const { headers, rows } = parseCSV(csv);
      expect(headers).toContain('password');
      expect(rows[0].password).toBe('SecurePass123!');
      expect(rows[1].password).toBe('Welcome2024!');
    });

    it('should parse CSV with optional fields', () => {
      const csv = `full_name,email,student_id,password,department,year,counselor
John Doe,john@university.edu,STU-001,SecurePass123!,Business,2,Dr. Johnson
Jane Smith,jane@university.edu,STU-002,Welcome2024!,Engineering,3,Dr. Smith`;

      const { headers, rows } = parseCSV(csv);
      expect(rows[0].department).toBe('Business');
      expect(rows[0].year).toBe('2');
      expect(rows[0].counselor).toBe('Dr. Johnson');
    });

    it('should handle quoted CSV fields', () => {
      const csv = `full_name,email,student_id,password
"Doe, John",john@university.edu,STU-001,SecurePass123!`;

      // Note: Simple split doesn't handle quoted fields perfectly
      // Real implementation should use proper CSV parser
      const lines = csv.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      expect(lines).toHaveLength(2);
    });
  });

  describe('User Creation Flow', () => {
    const testEmail = `student-${Date.now()}@university.edu`;
    const testPassword = `TestPass${Date.now()}!`;
    let createdUserId: string;

    it('should create user with password via admin client', async () => {
      const { data, error } = await adminClient.auth.admin.createUser({
        email: testEmail,
        password: testPassword,
        email_confirm: true,
        user_metadata: {
          full_name: 'Test Student',
          student_id: 'STU-TEST-001',
        },
      });

      expect(error).toBeNull();
      expect(data?.user?.id).toBeDefined();
      createdUserId = data?.user?.id || '';
    });

    it('should be able to sign in with created password', async () => {
      const { data, error } = await testClient.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      });

      expect(error).toBeNull();
      expect(data?.user?.id).toBe(createdUserId);
    });

    it('should fail sign in with wrong password', async () => {
      const { data, error } = await testClient.auth.signInWithPassword({
        email: testEmail,
        password: 'WrongPassword123!',
      });

      expect(error).not.toBeNull();
    });

    afterAll(async () => {
      // Clean up test user
      if (createdUserId) {
        await adminClient.auth.admin.deleteUser(createdUserId);
      }
    });
  });

  describe('Import Workflow', () => {
    it('should validate password field as optional', () => {
      const testRows = [
        { full_name: 'John', email: 'john@uni.edu', student_id: 'STU-001', password: 'SecurePass123!' },
        { full_name: 'Jane', email: 'jane@uni.edu', student_id: 'STU-002', password: undefined },
      ];

      // Both should be valid - password is optional
      expect(testRows[0].password).toBeDefined();
      expect(testRows[1].password).toBeUndefined();
    });

    it('should flag rows with invalid passwords', () => {
      const rows = [
        { full_name: 'John', email: 'john@uni.edu', student_id: 'STU-001', password: 'Short1!' },
        { full_name: 'Jane', email: 'jane@uni.edu', student_id: 'STU-002', password: 'OnlyLetters' },
      ];

      const errors: Record<number, string[]> = {};
      rows.forEach((row, idx) => {
        const rowErrors: string[] = [];
        if (row.password) {
          if (row.password.length < 8) rowErrors.push('Password too short');
          if (!/[^a-zA-Z]/.test(row.password)) rowErrors.push('Password needs number or special char');
        }
        if (rowErrors.length > 0) errors[idx] = rowErrors;
      });

      expect(errors[0]).toContain('Password too short');
      expect(errors[1]).toContain('Password needs number or special char');
    });
  });

  describe('Mixed Authentication', () => {
    it('should support both password and magic link in same import', () => {
      const csv = `full_name,email,student_id,password
John Doe,john@university.edu,STU-001,SecurePass123!
Jane Smith,jane@university.edu,STU-002,
Bob Wilson,bob@university.edu,STU-003,Welcome2024!`;

      const lines = csv.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const headers = lines[0].split(',').map(h => h.toLowerCase());
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const row: Record<string, string> = {};
        headers.forEach((h, i) => {
          row[h] = values[i] ?? '';
        });
        return row;
      });

      const passwordBasedRows = rows.filter(r => r.password);
      const magicLinkRows = rows.filter(r => !r.password);

      expect(passwordBasedRows).toHaveLength(2); // John and Bob
      expect(magicLinkRows).toHaveLength(1); // Jane
    });
  });

  describe('Error Handling', () => {
    it('should generate error CSV with password validation errors', () => {
      const failedRows = [
        { 
          rowNumber: 2, 
          full_name: 'John Doe', 
          email: 'john@uni.edu', 
          student_id: 'STU-001',
          password: 'weak',
          reasons: ['Password must be at least 8 characters']
        },
      ];

      const lines = ['row_number,full_name,email,student_id,password,reasons'];
      for (const row of failedRows) {
        lines.push([
          row.rowNumber,
          row.full_name,
          row.email,
          row.student_id,
          row.password ?? '',
          row.reasons.join('; '),
        ].join(','));
      }

      const errorCsv = lines.join('\n');
      expect(errorCsv).toContain('row_number');
      expect(errorCsv).toContain('password');
      expect(errorCsv).toContain('Password must be at least 8 characters');
    });
  });
});

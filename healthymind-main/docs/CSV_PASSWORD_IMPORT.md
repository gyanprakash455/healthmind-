# CSV Student Import with Password Support

## Overview
The CSV student import feature now supports password-based authentication. Students can be imported with pre-set passwords and login directly using email and password credentials.

## Features

### Two Authentication Methods

#### 1. Password-Based Login (New)
- Students are imported with passwords in the CSV
- Students can login immediately with email + password
- Useful for onboarding programs where passwords are pre-shared

#### 2. Magic Link (Original)
- If no password is provided in CSV, magic link is used
- Students receive a one-time sign-in link via email
- More secure but requires email setup

## CSV Format

### Required Columns (Only 3!)
- `full_name` - Student's full name
- `email` - Student's Gmail address (must end with @gmail.com)
- `password` - Student's login password (8+ chars, must contain numbers/special chars)

### Optional Columns
- `student_id` - Unique student identifier (auto-generated if not provided)
- `department` - Student's department
- `year` - Academic year (e.g., 2, 3, 4)
- `counselor` - Assigned counselor name

## Password Requirements

Passwords must meet these criteria:
- **Minimum 8 characters** long
- **Must contain at least one number or special character** (e.g., `!@#$%^&*`)
- Examples: `SecurePass123!`, `Welcome2024!`, `MyPassword@123`
## Student ID Generation

If `student_id` is not provided in CSV:
- System automatically generates unique IDs
- Format: `STU-[EMAIL_PREFIX]-[TIMESTAMP]-[INDEX]`
- Example: `STU-JOH-1715600000000-0`
- You can optionally provide your own IDs by including the `student_id` column
## Example CSV

### Simplest Format (Just 3 Columns!)
```csv
full_name,email,password
Ava Morris,ava.morris@gmail.com,SecurePass123!
Noah Lee,noah.lee@gmail.com,SecurePass456!
Sarah Chen,sarah.chen@gmail.com,Welcome2024!
```

### With Optional Fields
```csv
full_name,email,password,student_id,department,year,counselor
Ava Morris,ava.morris@gmail.com,SecurePass123!,STU-1001,Wellness,2,Dr. Vega
Noah Lee,noah.lee@gmail.com,SecurePass456!,STU-1002,Engineering,3,Dr. Vega
Sarah Chen,sarah.chen@gmail.com,Welcome2024!,,Computer Science,1,Dr. Patel
```

### Notes:
- **All 3 examples**: Students login immediately after import
- **Sarah Chen**: No student_id provided, will be auto-generated
- **Optional fields**: Leave blank or omit columns as needed

## Upload Process

### Step 1: Prepare CSV
1. Create a CSV file with required columns
2. Optionally add passwords for direct login
3. Save with `.csv` extension

### Step 2: Upload
1. Navigate to Admin Dashboard → Student Management
2. Click "Upload students for [Institution Name]"
3. Download template (if needed)
4. Drag & drop CSV or click to browse

### Step 3: Validation
- System validates all rows:
  - Checks domain restrictions (Gmail addresses only - @gmail.com)
  - Validates email format
  - Verifies password strength (if provided)
  - Detects duplicate emails/student IDs
  - Checks seat availability

### Step 4: Review & Provision
- Review flagged errors (if any)
- Download error CSV to fix issues
- Click "Provision Students" to create accounts

### Step 5: Distribution
- Password-based students receive direct sign-in URL
- Magic link students receive email with sign-in link
- All students gain immediate access to platform

## Login Instructions

### For Password-Based Students (All Students Now!)
```
Email: ava.morris@gmail.com
Password: SecurePass123!
Go to: https://app.healthymind.com/auth/sign-in
→ Students login immediately and access dashboard
```

## Error Handling

### Common Errors

| Error | Solution |
|-------|----------|
| "Password must be at least 8 characters" | Use 8+ character passwords |
| "Password must contain numbers or special characters" | Add `!@#$%^&*` or numbers |
| "Gmail addresses only (user@gmail.com)" | Use Gmail address (e.g., student@gmail.com) |
| "Duplicate email in file" | Remove duplicate rows |
| "Seat limit overflow" | Contact institution to increase seat limit |

### Error CSV Export
- Failed rows are available in error CSV download
- Each row shows specific validation errors
- Fix and re-upload

## Security Considerations

### Best Practices
1. **Never share passwords** in plain text email
2. **Distribute passwords securely** (e.g., student portal, secure email)
3. **Use HTTPS** for all CSV uploads
4. **Audit logs** track all import activities
5. **Seat tracking** monitors license usage

### Data Privacy
- Passwords are hashed using Supabase Auth security
- Only institutional admins can view/download import links
- All activities are logged for compliance

## API Details

### Endpoint
```
POST /api/tenant/seats/import
```

### Request
```javascript
const formData = new FormData();
formData.append('file', csvFile);
formData.append('institutionName', 'University of Example');
formData.append('seatLimit', '500');
formData.append('allowedDomains', 'gmail.com');

fetch('/api/tenant/seats/import', {
  method: 'POST',
  body: formData
});
```

### Response
```json
{
  "success": true,ava.morris@university.edu&access_source=university"],
  "errorCsv": "row_number,full_name,email,password,student_id,department,year,counselor,reasons\n..."
}
```

**Key Points:**
- `onboardingLinks` contains direct sign-in URLs for password-based login
- All students can login immediately (email is auto-confirmed)
- No magic link emails needed (unless you implement hybrid approach) "success": 10,
    "skipped": 0,
    "failed": 2,
    "duplicateCount": 1,
    "domainRejected": 1,
    "availableSeats": 490
  },
  "onboardingLinks": ["https://app.example.com/auth/sign-in?email=..."],
  "errorCsv": "row_number,full_name,email,student_id,password,department,year,counselor,reasons\n..."
}
```

## Troubleshooting

### Students Can't Login with Password
1. Verify password is at least 8 characters
2. Check email is correct (case-sensitive)
3. Ensure email is confirmed (auto-confirmed on import)
4. Try password reset if needed

### Magic Link Not Received
1. Check spam/junk folder
2. Verify email address is correct
3. Links expire after 24 hours
4. Re-upload student to generate new link

### Import Fails
1. Download error CSV
2. Check validation errors
3. Fix data (especially password strength)
4. Re-upload CSV

## Audit & Compliance

### Audit Logs
All imports are tracked in `audit_logs` table:
- Admin who performed import
- Timestamp of import
- Number of students provisioned
- Failed row details
- Authentication method used (password/magic link)

### Compliance
- FERPA compliant (family privacy)
- Data encryption in transit (HTTPS)
- Passwords notSimplest Format (3 Columns)
**Use Case**: Fastest onboarding, no extra data needed

```csv
full_name,email,password
John Smith,john.smith@gmail.com,SecurePass123!
Jane Doe,jane.doe@gmail.com,Welcome2024!
```

**Result**: 
- Students login immediately
- Student IDs auto-generated
- Ready for instant platform access

### Example 2: With Student IDs
**Use Case**: Match your existing student ID system

```csv
full_name,email,password,student_id
John Smith,john.smith@gmail.com,SecurePass123!,STU-2024-001
Jane Doe,jane.doe@gmail.com,Welcome2024!,STU-2024-002
```

**Result**:
- Students login immediately
- Your custom student IDs preserved
- Integration with existing systems

### Example 3: Full Information
**Use Case**: Comprehensive student profile import

```csv
full_name,email,password,student_id,department,year,counselor
Alice Cooper,alice.cooper@gmail.com,SecurePass@2024,STU-2024-003,Music,3,Dr. Brown
Bob Dylan,bob.dylan@gmail.com,Welcome@2024,STU-2024-004,Literature,2,Dr. Green
```

**Result**: 
- All student info available
- Students login immediately
- Full profile setup on first loginor
Charlie Brown,charlie.brown@gmail.com,MySecurePass@123,Psychology,1,Dr. Green
Diana Prince,diana.prince@gmail.com,HistoryPassw0rd!,History,4,Dr. Wonder
```

**Result**: All students receive magic link emails

## Support

For issues or questions:
- Contact admin support: admin@healthymind.com
- Check audit logs for import history
- Review error CSV for specific validation issues
- Contact Supabase support for auth issues

# CSV Import Backward Compatibility Guide

## ⚠️ Breaking Change - New Format Required

**Password is now REQUIRED** in CSV imports. This is a simplified, breaking change to streamline student onboarding.

### Old Format (No Longer Supported)
```csv
full_name,email,student_id,department
John Smith,john@university.edu,STU-001,Business
```
❌ Will fail - password is required

### New Format (Required)
```csv
full_name,email,password
John Smith,john@university.edu,SecurePass123!
```
✅ Works - password is now required

## What Changed

| Aspect | Before | After |
|--------|--------|-------|
| Required Columns | full_name, email, student_id | full_name, email, password |
| Password | Optional | **Required** |
| Student ID | Required | Optional (auto-generated) |
| Authentication | Magic link (email) | Direct password login |
| Login Time | Delayed (wait for email) | Immediate access |

## New Student ID Generation

If you don't provide `student_id`, the system auto-generates:

```
STU-JOH-1715600000000-0
│   │   │                 │
│   │   │                 └─ Row index
│   │   └─ Timestamp
│   └─ Email prefix
└─ Prefix
```

**You can still provide custom IDs** by including `student_id` column:
```csv
full_name,email,password,student_id
John Smith,john@university.edu,SecurePass123!,STU-2024-001
```

## Migration Path

### If You Have Old CSVs
1. Add `password` column
2. Generate or provide passwords (8+ chars, numbers/special chars)
3. Remove or leave `student_id` blank (will be auto-generated)
4. Re-upload

### Simple Migration Template
```csv
full_name,email,password
John Smith,john@university.edu,SecurePass123!
Jane Doe,jane@university.edu,Welcome2024!
Sarah Chen,sarah.chen@university.edu,MyPass@456
```

## Benefits of New Format

✅ **Simpler** - Only 3 required columns
✅ **Faster** - Students login immediately (no email wait)
✅ **Easier** - No need to manage student IDs (auto-generated)
✅ **Cleaner** - Less data entry required

## Password Requirements

Passwords must:
- Be **8+ characters** long
- Contain **numbers or special characters** (!@#$%^&*)

Examples:
- ✅ `SecurePass123!`
- ✅ `Welcome2024!`
- ✅ `MyPassword@456`
- ❌ `password` (too short, no special chars)
- ❌ `OnlyLetters` (no numbers/special chars)

## Error Handling

If you try to upload old format CSV:
```
Error: Missing required column(s): password
```

**Solution**: Add password column and re-upload

## Timeline

| Date | Action |
|------|--------|
| Now | New format required |
| - | No grace period |
| - | All imports must use new format |

## Examples

### Example 1: Minimal (Just Required Fields)
```csv
full_name,email,password
Alice,alice@uni.edu,SecurePass123!
Bob,bob@uni.edu,Welcome2024!
```

### Example 2: With Student IDs
```csv
full_name,email,password,student_id
Alice,alice@uni.edu,SecurePass123!,STU-001
Bob,bob@uni.edu,Welcome2024!,STU-002
```

### Example 3: With All Options
```csv
full_name,email,password,student_id,department,year,counselor
Alice,alice@uni.edu,SecurePass123!,STU-001,CS,2,Dr. Brown
Bob,bob@uni.edu,Welcome2024!,STU-002,Math,3,Dr. Green
```

## FAQ

**Q: What if I have thousands of existing imports?**
A: Add password column and re-upload. System will detect and handle accordingly.

**Q: Can I still use custom student IDs?**
A: Yes, include `student_id` column with your values.

**Q: What if I don't provide student_id?**
A: Auto-generated with format: `STU-[PREFIX]-[TIMESTAMP]-[INDEX]`

**Q: Do students get emails anymore?**
A: No emails needed! They login directly with password provided.

**Q: Can I revert to old format?**
A: No, password is now required for security and speed.

## Support

- Migration help? See CSV_PASSWORD_IMPORT.md
- Questions? Check CSV_PASSWORD_IMPORT_QUICKSTART.md
- Issues? Contact admin support

---

**Summary**: Password now REQUIRED. No email delays. Students login immediately. Simpler format = faster onboarding! 🚀

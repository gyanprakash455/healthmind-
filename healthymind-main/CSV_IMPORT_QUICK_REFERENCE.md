# CSV Student Import - Quick Reference Card

## 📋 CSV Format

**ONLY 3 REQUIRED COLUMNS:**

```csv
full_name,email,password
John Smith,john.smith@gmail.com,SecurePass123!
Jane Doe,jane.doe@gmail.com,Welcome2024!
```

## ✅ Requirements

| Field | Required | Format | Example |
|-------|----------|--------|---------|
| **full_name** | ✅ Yes | Text | John Smith |
| **email** | ✅ Yes | Gmail only (@gmail.com) | john.smith@gmail.com |
| **password** | ✅ Yes | 8+ chars, numbers or special | SecurePass123! |
| student_id | ❌ No | Text or blank | STU-001 |
| department | ❌ No | Text | Business |
| year | ❌ No | Number | 2 |
| counselor | ❌ No | Text | Dr. Smith |

## 🔐 Password Rules

- ✅ **Minimum 8 characters**
- ✅ **Must have numbers (0-9) OR special chars (!@#$%^&*)**

**Valid Examples:**
- `SecurePass123!` ✓
- `Welcome2024!` ✓
- `MyPassword@456` ✓
- `Pass@123` ✓
- `Student2024!` ✓

**Invalid Examples:**
- `password` ✗ (too short, no numbers/special)
- `OnlyLetters` ✗ (no numbers/special)
- `12345678` ✗ (only numbers, no letters)

## 📤 Upload Steps

1. **Create CSV** - Save as `.csv` file
2. **Open Admin Dashboard**
3. **Navigate to** Student Management / University Roster Import
4. **Upload File** - Drag & drop or click browse
5. **Review Preview** - Check for errors
6. **Click Provision** - Create student accounts
7. **Download Links** - Share sign-in URLs with students

## 🎯 What Happens After Upload

| Item | Details |
|------|---------|
| **User Creation** | Supabase account created with password |
| **Email** | Auto-confirmed (no verification needed) |
| **Student ID** | Auto-generated if not provided |
| **Login** | Students can login immediately |
| **Dashboard** | Full access upon first login |

## 📧 Student Login Info

```
URL: https://app.healthymind.com/auth/sign-in
Email: john.smith@gmail.com
Password: SecurePass123!
→ Instant dashboard access (no email required)
```

## 🆔 Student ID Handling

**If NOT PROVIDED:**
- Auto-generated: `STU-JOH-1715600000000-0`

**If PROVIDED:**
```csv
full_name,email,password,student_id
John Smith,john@university.edu,SecurePass123!,STU-2024-001
```

## ⚠️ Common Errors

| Error | Fix |
|-------|-----|
| `Missing required column(s): password` | Add password column |
| `Password must be at least 8 characters` | Use 8+ characters |
| `Password must contain numbers or special characters` | Add 123 or !@#$ |
| `Gmail addresses only (user@gmail.com)` | Use Gmail address (e.g., user@gmail.com) |
| `Duplicate email in file` | Remove duplicate rows |
| `Seat limit overflow` | Increase seat allocation |

## 📥 Error CSV

If errors occur:
1. System creates error CSV
2. Shows each failed row with reasons
3. Download error CSV
4. Fix issues
5. Re-upload

## 🔒 Security

✅ Passwords hashed (bcrypt)
✅ HTTPS encrypted
✅ Admin access only
✅ Audit logged
✅ Email auto-confirmed

## 📚 Full Examples

### Minimal (3 Columns)
```csv
full_name,email,password
Alice,alice.smith@gmail.com,SecurePass123!
Bob,bob.jones@gmail.com,Welcome2024!
```

### With Student IDs
```csv
full_name,email,password,student_id
Alice,alice.smith@gmail.com,SecurePass123!,STU-001
Bob,bob.jones@gmail.com,Welcome2024!,STU-002
```

### Full Format
```csv
full_name,email,password,student_id,department,year,counselor
Alice,alice.smith@gmail.com,SecurePass123!,STU-001,CS,2,Dr. Brown
Bob,bob.jones@gmail.com,Welcome2024!,STU-002,Math,3,Dr. Green
```

## 🔄 Workflow

```
Create CSV
    ↓
Upload to Admin Dashboard
    ↓
System Validates
    ├→ Password strength ✓
    ├→ Email format ✓
    ├→ Domain restrictions ✓
    ├→ Duplicates ✓
    └→ Seat availability ✓
    ↓
Provision Students
    ├→ Create Supabase users
    ├→ Auto-confirm emails
    ├→ Generate student IDs
    ├→ Assign seats
    └→ Log audit trail
    ↓
Students Can Login
    → Direct access to dashboard
    → No email verification needed
    → Full platform access
```

## 💡 Pro Tips

1. **Password Generator**: Use secure random passwords
   - `SecurePass` + current year + `!`
   - e.g., `SecurePass2024!`

2. **Batch Imports**: Upload 100+ students at once
   - System handles large files efficiently
   - Error CSV only shows failures

3. **Custom Student IDs**: Use your existing IDs
   - Maintain data consistency
   - Easy integration with systems

4. **Optional Fields**: Add only what you need
   - Minimal = 3 columns
   - Full = 7 columns

5. **Retries**: Failed rows can be fixed
   - Download error CSV
   - Correct data
   - Re-upload same file

## 📞 Support

**Need Help?**
- See: [CSV_PASSWORD_IMPORT.md](../docs/CSV_PASSWORD_IMPORT.md)
- See: [CSV_PASSWORD_IMPORT_QUICKSTART.md](../docs/CSV_PASSWORD_IMPORT_QUICKSTART.md)
- Email: admin@healthymind.com

---

**TL;DR:** 3 columns (full_name, email, password) → Upload → Done! Students login immediately! 🚀

# CSV Password Import - Quick Start Guide for Admins

## 30-Second Overview
Students are now imported with ONLY 3 required fields: full name, email, and password. That's it! No student ID needed - it's auto-generated. Students can login immediately after import.

## Step 1: Create Your CSV

### Simplest Format (All You Need!)
```csv
full_name,email,password
John Smith,john.smith@gmail.com,SecurePass123!
Jane Doe,jane.doe@gmail.com,Welcome2024!
Sarah Chen,sarah.chen@gmail.com,MyPass@456
```

### With Optional Fields (Department, Student ID)
```csv
full_name,email,password,department,student_id
John Smith,john.smith@gmail.com,SecurePass123!,Business,STU-001
Jane Doe,jane.doe@gmail.com,Welcome2024!,Engineering,STU-002
Sarah Chen,sarah.chen@gmail.com,MyPass@456,Math,STU-003
```

**Note:** If you don't provide student_id, it will be auto-generated automatically!

## Step 2: Password Requirements
Make sure passwords are:
- ✅ At least **8 characters** long
- ✅ Contain **numbers or special characters** (!@#$%^&*)

Examples:
- ✅ `SecurePass123!`
- ✅ `Welcome2024!`
- ✅ `MyPassword@456`
- ❌ `password` (too short, no special chars)
- ❌ `OnlyLetters` (no numbers/special chars)

## Step 3: Upload CSV

1. Go to **Admin Dashboard**
2. Find **Student Management** or **University Roster Import**
3. Click **Upload students for [Your Institution]**
4. **Drag & drop** your CSV or click to browse
5. Review the preview
6. Click **Provision Students**

## Step 4: Students Can Login Immediately!

Each student receives:
- **Email**: `john.smith@gmail.com`
- **Password**: `SecurePass123!`
- **Sign-in URL**: `https://app.healthymind.com/auth/sign-in`

Students are ready to access the dashboard right away!

## Auto-Generated Student IDs

If you don't provide student_id:
```csv
full_name,email,password
John Smith,john.smith@gmail.com,SecurePass123!
Jane Doe,jane.doe@gmail.com,Welcome2024!
```

The system automatically generates unique IDs like:
- `STU-JOH-1715600000000-0`
- `STU-JAN-1715600000000-1`

## Troubleshooting

### "Password must be at least 8 characters"
→ Use longer passwords (8+ characters)

### "Password must contain numbers or special characters"
→ Add `123` or `!@#$` to password

### "Gmail addresses only (user@gmail.com)"
→ Make sure emails end with @gmail.com (e.g., student@gmail.com)

### "Duplicate email in file"
→ Remove duplicate rows

### Error CSV
- Download the error CSV from the response
- Review validation errors
- Fix the data
- Re-upload

## Security Notes

✅ Passwords are securely hashed (not stored in plain text)
✅ Only institutional admins can see import links
✅ All imports are audited and logged
✅ Use HTTPS (automatically handled)

## Support

- Have questions? Check docs/CSV_PASSWORD_IMPORT.md
- Need help? Contact admin support
- Found a bug? Report it with your error CSV

---

**That's it!** Three columns: full_name, email, password. Students login immediately! 🎉

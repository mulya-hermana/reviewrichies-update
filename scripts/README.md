# Admin User Creation Scripts

This directory contains scripts to create admin users and modify user roles in the ReviewRichies application.

## Available Scripts

### 1. Create New Admin User
- File: `create-admin-user.ts` (Deno) or `create-admin-user.js` (Node.js)
- Description: Creates a new admin user with email `tutitato4@gmail.com`

### 2. Make Existing User Admin
- File: `make-user-admin.ts` (Deno) or `make-user-admin.js` (Node.js)
- Description: Changes the role of existing user `mhrmna_@upi.edu` to admin

### 3. Simple Admin Creation
- File: `create-admin-user-simple.ts` (Deno)
- Description: Creates an admin user by calling the existing `create-admin` function

## Environment Variables Required

All scripts require the following environment variables:

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (for admin operations)
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key (for function calls)

## Usage Instructions

### For Deno Scripts:
```bash
# Set environment variables
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
export SUPABASE_ANON_KEY="your-anon-key"

# Run the script to create new admin user
deno run --allow-net --allow-env --allow-read create-admin-user.ts

# Run the script to make existing user admin
deno run --allow-net --allow-env --allow-read make-user-admin.ts
```

### For Node.js Scripts:
```bash
# Set environment variables
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Install dependencies
npm install

# Run the script to create new admin user
npm run create-admin

# Run the script to make existing user admin
npm run make-admin
```

## Default Credentials

The create-admin scripts will create an admin user with the following default credentials:

- Email: `tutitato4@gmail.com`
- Password: `AdminPass123!` (should be changed after first login)

## SQL Migration

There are also SQL migration files that can be used:
- `20250920000003_add_tutitato_admin_user.sql`: Creates admin user with email `tutitato4@gmail.com`
- `20250920000004_make_mhrmna_admin.sql`: Makes existing user `mhrmna_@upi.edu` an admin
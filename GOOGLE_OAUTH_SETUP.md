# Google OAuth 2.0 Setup Guide

This guide explains how to set up Google OAuth 2.0 for the Airport Management System, allowing users to sign in with their Gmail accounts.

## Overview

Google OAuth 2.0 allows any user with a Gmail account to sign in to the system. This is different from SAML SSO (which is for enterprise Google Workspace users only).

## Quick Setup (5 minutes)

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click the project dropdown → **New Project**
3. Enter project name: `Airport Management System`
4. Click **Create**

### Step 2: Enable Google+ API

1. In your project, go to **APIs & Services** → **Library**
2. Search for `Google+ API` or `Google People API`
3. Click **Enable**

### Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** (allows any Google account)
3. Fill in required fields:
   - **App name**: `Airport Management System`
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Click **Save and Continue**
5. Skip scopes (default is fine)
6. Add test users if needed
7. Click **Save and Continue**

### Step 4: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Web application**
4. Configure:
   - **Name**: `Airport Management System Web Client`
   - **Authorized JavaScript origins**: 
     - `http://localhost:3000`
     - `http://localhost:5000`
   - **Authorized redirect URIs**:
     - `http://localhost:5000/api/auth/google/callback`
5. Click **Create**
6. **Copy the Client ID and Client Secret**

### Step 5: Update .env File

Add your credentials to `backend/.env`:

```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Step 6: Restart Backend

```bash
cd backend
npm run dev
```

## Verify Setup

1. Open [http://localhost:5000/api/auth/sso/status](http://localhost:5000/api/auth/sso/status)
2. You should see: `"googleEnabled": true`
3. Open the login page at [http://localhost:3000](http://localhost:3000)
4. You should see the **"Sign in with Google"** button

## Testing the Login Flow

1. Click **"Sign in with Google"**
2. Select your Google account
3. Authorize the application
4. You'll be redirected back and logged in

## User Provisioning

When a user signs in with Google for the first time:
- A new account is automatically created
- Username is generated from their email
- Default role is set from `SSO_DEFAULT_ROLE` (default: `viewer`)
- Their profile picture is saved

## Troubleshooting

### "Sign in with Google" button doesn't appear

- Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in `.env`
- Restart the backend server after updating `.env`
- Check browser console for errors

### "redirect_uri_mismatch" error

- Ensure the callback URL in Google Console matches exactly:
  `http://localhost:5000/api/auth/google/callback`
- Wait a few minutes for Google to propagate changes

### "Access blocked: This app's request is invalid"

- Verify OAuth consent screen is configured
- Check that your redirect URI is added to authorized URIs

### User gets "viewer" role but should have higher access

- Admin can update user roles in User Management
- Or change `SSO_DEFAULT_ROLE` in `.env` before user creation

## Production Deployment

When deploying to production:

1. Update **Authorized JavaScript origins**:
   - `https://your-domain.com`

2. Update **Authorized redirect URIs**:
   - `https://your-domain.com/api/auth/google/callback`

3. Update `.env`:
   ```env
   GOOGLE_CALLBACK_URL=https://your-domain.com/api/auth/google/callback
   FRONTEND_URL=https://your-domain.com
   ```

## Security Notes

- Keep `GOOGLE_CLIENT_SECRET` secure - never commit it to version control
- Use environment variables in production
- Enable HTTPS for production deployments
- Consider restricting to specific email domains if needed

---

**Current Status:** Implementation complete ✅  
**Next Step:** Configure Google Cloud Console and add credentials to `.env`

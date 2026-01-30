# SAML SSO Integration Guide - Google Workspace

This guide walks you through configuring SAML Single Sign-On (SSO) for your Airport Management System using Google Workspace as the Identity Provider (IdP).

## 📋 Prerequisites

- Google Workspace Admin account
- Access to Google Admin Console
- Your application running on a publicly accessible URL (for production) or localhost (for testing)

## 🔧 Part 1: Configure Your Application (Service Provider)

### 1. Update Environment Variables

Edit your backend `.env` file (`backend/.env`) with the following SAML configuration:

```env
# SAML SSO Configuration
SAML_ENTRY_POINT=https://accounts.google.com/o/saml2/idp?idpid=YOUR_IDP_ID
SAML_ISSUER=airport-management-system
SAML_CALLBACK_URL=http://localhost:5000/api/auth/saml/callback
SAML_CERT=YOUR_GOOGLE_X509_CERTIFICATE_HERE

# Frontend URL
FRONTEND_URL=http://localhost:3000

# SSO User Provisioning
SSO_DEFAULT_ROLE=viewer
```

**Note:** You'll get `SAML_ENTRY_POINT` and `SAML_CERT` from Google Admin Console in the next steps.

### 2. Get Service Provider Metadata

Your application automatically generates SP metadata. Access it at:

```
http://localhost:5000/api/auth/saml/metadata
```

**Important SP Information (needed for Google Admin):**
- **SP Entity ID:** `airport-management-system`
- **ACS URL:** `http://localhost:5000/api/auth/saml/callback`

## 🔐 Part 2: Configure Google Workspace (Identity Provider)

### Step 1: Access Google Admin Console

1. Go to [Google Admin Console](https://admin.google.com)
2. Sign in with your Google Workspace admin account

### Step 2: Navigate to SAML Apps

1. Click **Apps** → **Web and mobile apps**
2. Click **Add App** → **Add custom SAML app**

### Step 3: App Details

1. **App name:** `Airport Management System` (or your preferred name)
2. **Description:** `SSO for Airport Management System`
3. **App icon:** (Optional) Upload your app logo
4. Click **Continue**

### Step 4: Download Google IdP Information

On the "Google Identity Provider details" page:

1. **Copy the SSO URL** - This is your `SAML_ENTRY_POINT`
   - Example: `https://accounts.google.com/o/saml2/idp?idpid=C01234567`

2. **Download the Certificate**
   - Click **Download Certificate**
   - Open the downloaded `.cer` file in a text editor
   - Copy the certificate content (without the `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----` headers)
   - This is your `SAML_CERT`

3. **Entity ID** - Note this for reference (usually `https://accounts.google.com/o/saml2?idpid=...`)

4. Click **Continue**

### Step 5: Configure Service Provider Details

Enter your application's Service Provider information:

1. **ACS URL:** `http://localhost:5000/api/auth/saml/callback`
   - For production: `https://yourdomain.com/api/auth/saml/callback`

2. **Entity ID:** `airport-management-system`

3. **Start URL:** (Optional) `http://localhost:3000`

4. **Signed Response:** ✅ Check this box

5. **Name ID format:** Select `EMAIL`

6. **Name ID:** Select `Basic Information > Primary email`

7. Click **Continue**

### Step 6: Attribute Mapping

Map Google Workspace attributes to SAML attributes:

| Google Directory Attribute | App Attribute |
|---------------------------|---------------|
| Primary email             | email         |
| First name                | firstName     |
| Last name                 | lastName      |

Click **Finish**

### Step 7: Enable the App

1. After creating the app, you'll see it in your apps list
2. Click on the app name
3. Click **User access**
4. Select **ON for everyone** or choose specific organizational units
5. Click **Save**

## 🔑 Part 3: Update Your Application Configuration

### 1. Add Google's Certificate to .env

Copy the certificate content from Step 4.2 and add it to your `.env` file:

```env
SAML_CERT=MIIDdDCCAlygAwIBAgIGAXoTp...rest_of_certificate...AwMTM=
```

**Important:** Remove all line breaks and headers. It should be one continuous string.

### 2. Add SSO URL to .env

Copy the SSO URL from Step 4.1:

```env
SAML_ENTRY_POINT=https://accounts.google.com/o/saml2/idp?idpid=C01234567
```

### 3. Restart Your Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ SAML SSO Strategy initialized successfully
```

## 🧪 Part 4: Test SSO Login

### 1. Access Your Application

Navigate to: `http://localhost:3000`

### 2. SSO Button Should Appear

You should now see a **"Continue with Google SSO"** button on the login page.

### 3. Test the Login Flow

1. Click **"Continue with Google SSO"**
2. You'll be redirected to Google's login page
3. Sign in with your Google Workspace account
4. Grant permissions if prompted
5. You'll be redirected back to your application
6. You should be automatically logged in!

## 🔍 Troubleshooting

### SSO Button Not Appearing

**Check:**
- Backend server is running
- Visit `http://localhost:5000/api/auth/sso/status`
- Should return: `{"enabled": true, "provider": "Google Workspace", ...}`

**If `enabled: false`:**
- Verify `SAML_ENTRY_POINT` and `SAML_CERT` are set in `.env`
- Restart backend server

### "SAML SSO is not configured" Error

- Check `.env` file has both `SAML_ENTRY_POINT` and `SAML_CERT`
- Ensure no extra spaces or line breaks in certificate
- Restart backend server

### Redirect Loop or "Authentication Failed"

**Common causes:**
1. **ACS URL mismatch**
   - Google Admin: `http://localhost:5000/api/auth/saml/callback`
   - .env: `SAML_CALLBACK_URL=http://localhost:5000/api/auth/saml/callback`
   - Must match exactly!

2. **Entity ID mismatch**
   - Google Admin: `airport-management-system`
   - .env: `SAML_ISSUER=airport-management-system`

3. **Certificate format**
   - Remove `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`
   - Remove all line breaks
   - Should be one continuous string

### User Not Auto-Provisioned

Check database:
```sql
SELECT * FROM users WHERE sso_provider = 'google_saml';
```

If no users appear:
- Check backend logs for errors
- Verify `SSO_DEFAULT_ROLE` is set in `.env`
- Ensure database migration ran successfully

## 🚀 Production Deployment

### 1. Update URLs for Production

In `.env`:
```env
SAML_CALLBACK_URL=https://yourdomain.com/api/auth/saml/callback
FRONTEND_URL=https://yourdomain.com
```

### 2. Update Google Admin Console

1. Go to your SAML app in Google Admin
2. Click **Service provider details**
3. Update **ACS URL** to: `https://yourdomain.com/api/auth/saml/callback`
4. Update **Start URL** to: `https://yourdomain.com`
5. Save changes

### 3. Enable HTTPS

- Ensure your production server uses HTTPS
- Update `NODE_ENV=production` in `.env`
- This enables secure cookies for sessions

## 📊 User Management

### Auto-Provisioning

When a user logs in via SSO for the first time:
- A new user account is automatically created
- Email is taken from Google Workspace
- Username is derived from email (part before @)
- Default role is set to `SSO_DEFAULT_ROLE` (default: `viewer`)

### Manual Role Assignment

To assign specific roles to SSO users:

1. User logs in via SSO (auto-provisioned)
2. Admin updates role in User Management page
3. Role persists for future logins

### Disable SSO for Specific Users

SSO users can still use traditional login if:
- Admin sets a password for their account
- They use username/password instead of SSO button

## 🔐 Security Best Practices

1. **Use HTTPS in Production** - Never use HTTP for SAML in production
2. **Restrict Access** - In Google Admin, limit SSO to specific organizational units
3. **Regular Audits** - Review SSO users periodically
4. **Certificate Rotation** - Update certificates when Google rotates them
5. **Session Timeout** - Configure appropriate session timeouts

## 📝 API Endpoints

Your application now has these SSO endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/sso/status` | GET | Check if SSO is enabled |
| `/api/auth/saml/login` | GET | Initiate SSO login |
| `/api/auth/saml/callback` | POST | Handle IdP response |
| `/api/auth/saml/metadata` | GET | SP metadata XML |

## 🎯 Next Steps

- [ ] Test SSO with multiple users
- [ ] Configure role mappings based on Google Groups (advanced)
- [ ] Set up SSO for production environment
- [ ] Document SSO process for end users
- [ ] Configure session timeout policies

## 📞 Support

For issues:
1. Check backend console logs
2. Check browser console for errors
3. Verify Google Admin Console configuration
4. Review this guide's troubleshooting section

---

**Congratulations!** 🎉 Your Airport Management System now supports Google Workspace SSO!

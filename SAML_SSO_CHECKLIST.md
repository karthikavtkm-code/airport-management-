# SAML SSO Implementation Checklist

Use this checklist to track your SAML SSO implementation progress.

## ✅ Phase 1: Backend Setup

- [x] Install required npm packages
  - [x] `passport`
  - [x] `passport-saml`
  - [x] `express-session`

- [x] Create SAML configuration file
  - [x] `backend/config/saml.js`

- [x] Create SAML authentication middleware
  - [x] `backend/middleware/samlAuth.js`

- [x] Update authentication controller
  - [x] Add `samlCallback` handler
  - [x] Add `getSsoStatus` handler

- [x] Update authentication routes
  - [x] Add `/api/auth/sso/status` endpoint
  - [x] Add `/api/auth/saml/login` endpoint
  - [x] Add `/api/auth/saml/callback` endpoint
  - [x] Add `/api/auth/saml/metadata` endpoint

- [x] Update server configuration
  - [x] Add session middleware
  - [x] Initialize Passport
  - [x] Initialize SAML strategy

- [ ] Run database migration
  ```bash
  cd backend
  node migrate-sso-support.js
  ```

- [ ] Update `.env` file (will be done after Google setup)
  - [ ] `SAML_ENTRY_POINT`
  - [ ] `SAML_CERT`
  - [x] `SAML_ISSUER`
  - [x] `SAML_CALLBACK_URL`
  - [x] `FRONTEND_URL`
  - [x] `SSO_DEFAULT_ROLE`
  - [x] `SESSION_SECRET`

## ✅ Phase 2: Frontend Setup

- [x] Create SSO callback page
  - [x] `frontend/src/pages/SsoCallback.jsx`
  - [x] `frontend/src/pages/SsoCallback.css`

- [x] Update login page
  - [x] Add SSO status check
  - [x] Add SSO login handler
  - [x] Add SSO button UI
  - [x] Add divider styling

- [x] Update App routing
  - [x] Add BrowserRouter
  - [x] Add SSO callback route

## 📋 Phase 3: Google Workspace Configuration

- [ ] Access Google Admin Console
  - [ ] Go to https://admin.google.com
  - [ ] Navigate to Apps → Web and mobile apps

- [ ] Create SAML App
  - [ ] Click "Add App" → "Add custom SAML app"
  - [ ] Enter app name: "Airport Management System"
  - [ ] Add description and icon (optional)

- [ ] Download Google IdP Information
  - [ ] Copy SSO URL (SAML_ENTRY_POINT)
  - [ ] Download X.509 Certificate
  - [ ] Format certificate (remove headers, line breaks)

- [ ] Configure Service Provider Details
  - [ ] ACS URL: `http://localhost:5000/api/auth/saml/callback`
  - [ ] Entity ID: `airport-management-system`
  - [ ] Start URL: `http://localhost:3000`
  - [ ] Name ID format: EMAIL
  - [ ] Enable "Signed Response"

- [ ] Set Attribute Mapping
  - [ ] Primary email → `email`
  - [ ] First name → `firstName`
  - [ ] Last name → `lastName`

- [ ] Enable the App
  - [ ] Turn ON for everyone or specific OUs
  - [ ] Save configuration

## 🔧 Phase 4: Final Configuration

- [ ] Update backend `.env` with Google values
  ```env
  SAML_ENTRY_POINT=https://accounts.google.com/o/saml2/idp?idpid=YOUR_ID
  SAML_CERT=YOUR_CERTIFICATE_WITHOUT_HEADERS
  ```

- [ ] Restart backend server
  ```bash
  cd backend
  npm run dev
  ```

- [ ] Verify backend initialization
  - [ ] Check console for: "✅ SAML SSO Strategy initialized successfully"

## 🧪 Phase 5: Testing

- [ ] Run SSO configuration test
  ```bash
  cd backend
  node test-sso-config.js
  ```

- [ ] Verify SSO status endpoint
  - [ ] Visit: http://localhost:5000/api/auth/sso/status
  - [ ] Should return: `{"enabled": true, ...}`

- [ ] Check frontend login page
  - [ ] Visit: http://localhost:3000
  - [ ] Verify "Continue with Google SSO" button appears

- [ ] Test SSO login flow
  - [ ] Click "Continue with Google SSO"
  - [ ] Redirects to Google login
  - [ ] Authenticate with Google Workspace account
  - [ ] Redirects back to application
  - [ ] Shows "Completing Sign-In" animation
  - [ ] Successfully logs into dashboard

- [ ] Verify user auto-provisioning
  - [ ] Check database for new user
  ```sql
  SELECT * FROM users WHERE sso_provider = 'google_saml';
  ```
  - [ ] Verify user has correct email
  - [ ] Verify user has default role

- [ ] Test subsequent logins
  - [ ] Logout
  - [ ] Login again with SSO
  - [ ] Should be faster (user already exists)

## 🐛 Troubleshooting Checklist

If SSO button doesn't appear:
- [ ] Backend server is running
- [ ] SSO status endpoint returns `enabled: true`
- [ ] `SAML_ENTRY_POINT` is set in `.env`
- [ ] `SAML_CERT` is set in `.env`
- [ ] Backend server was restarted after `.env` changes

If authentication fails:
- [ ] ACS URL matches in Google Admin and `.env`
- [ ] Entity ID matches in Google Admin and `.env`
- [ ] Certificate has no headers or line breaks
- [ ] SAML app is enabled in Google Admin
- [ ] User's email domain matches Google Workspace

If user is not created:
- [ ] Database migration completed
- [ ] `SSO_DEFAULT_ROLE` is set in `.env`
- [ ] Check backend logs for errors
- [ ] Verify `users` table has SSO columns

## 🚀 Production Deployment Checklist

- [ ] Update production URLs in `.env`
  - [ ] `SAML_CALLBACK_URL=https://yourdomain.com/api/auth/saml/callback`
  - [ ] `FRONTEND_URL=https://yourdomain.com`

- [ ] Update Google Admin Console
  - [ ] Update ACS URL to production URL
  - [ ] Update Start URL to production URL

- [ ] Enable HTTPS
  - [ ] Set `NODE_ENV=production`
  - [ ] Verify SSL certificate is valid

- [ ] Test production SSO flow
  - [ ] Test login with SSO
  - [ ] Verify user creation
  - [ ] Test logout and re-login

- [ ] Security review
  - [ ] Session timeout configured
  - [ ] HTTPS enforced
  - [ ] Certificate expiry monitoring set up
  - [ ] Access logs enabled

## 📊 Success Criteria

Your SAML SSO implementation is complete when:

- [x] ✅ All backend files created/modified
- [x] ✅ All frontend files created/modified
- [ ] ✅ Database migration successful
- [ ] ✅ Google Admin Console configured
- [ ] ✅ Backend shows SSO initialized message
- [ ] ✅ SSO status endpoint returns enabled
- [ ] ✅ SSO button appears on login page
- [ ] ✅ SSO login flow works end-to-end
- [ ] ✅ Users are auto-provisioned
- [ ] ✅ Subsequent logins work correctly

## 📚 Reference Documents

- `SAML_SSO_SETUP_GUIDE.md` - Detailed setup instructions
- `SAML_SSO_QUICK_REFERENCE.md` - Quick reference card
- `SAML_SSO_IMPLEMENTATION.md` - Implementation summary
- `saml_sso_flow.png` - Visual flow diagram
- `sso_login_preview.png` - Login page preview

---

**Current Status:** Backend and Frontend implementation complete ✅  
**Next Step:** Run database migration and configure Google Workspace

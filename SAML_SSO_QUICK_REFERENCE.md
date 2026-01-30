# SAML SSO Quick Reference

## 🔑 Key Information for Google Admin Console

### Service Provider (SP) Details

| Field | Value |
|-------|-------|
| **Entity ID (SP Issuer)** | `airport-management-system` |
| **ACS URL (Callback URL)** | `http://localhost:5000/api/auth/saml/callback` |
| **Start URL** | `http://localhost:3000` |
| **Name ID Format** | EMAIL |
| **Signed Response** | ✅ Enabled |

### Attribute Mapping

| Google Attribute | SAML Attribute |
|-----------------|----------------|
| Primary email | `email` |
| First name | `firstName` |
| Last name | `lastName` |

## 📋 Required from Google Admin Console

After creating the SAML app in Google Admin, you need:

1. **SSO URL (IdP Entry Point)**
   - Found in: Google Identity Provider details
   - Example: `https://accounts.google.com/o/saml2/idp?idpid=C01234567`
   - Add to `.env` as: `SAML_ENTRY_POINT`

2. **X.509 Certificate**
   - Download from: Google Identity Provider details
   - Remove headers (`-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`)
   - Remove all line breaks
   - Add to `.env` as: `SAML_CERT`

## 🔧 Environment Variables (.env)

```env
# SAML SSO Configuration
SAML_ENTRY_POINT=https://accounts.google.com/o/saml2/idp?idpid=YOUR_IDP_ID
SAML_ISSUER=airport-management-system
SAML_CALLBACK_URL=http://localhost:5000/api/auth/saml/callback
SAML_CERT=YOUR_CERTIFICATE_HERE_WITHOUT_HEADERS_OR_LINEBREAKS

# Frontend
FRONTEND_URL=http://localhost:3000

# User Provisioning
SSO_DEFAULT_ROLE=viewer

# Session
SESSION_SECRET=supersecret_session_key_airport_456
```

## 🚀 Quick Start Commands

```bash
# 1. Run database migration
cd backend
node migrate-sso-support.js

# 2. Start backend
npm run dev

# 3. Start frontend (in new terminal)
cd ../frontend
npm run dev

# 4. Check SSO status
curl http://localhost:5000/api/auth/sso/status
```

## ✅ Verification Checklist

- [ ] Database migration completed successfully
- [ ] `SAML_ENTRY_POINT` added to `.env`
- [ ] `SAML_CERT` added to `.env` (no headers, no line breaks)
- [ ] Backend server restarted
- [ ] SSO status endpoint returns `enabled: true`
- [ ] SSO button appears on login page
- [ ] SAML app enabled in Google Admin Console
- [ ] Test login successful

## 🔍 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| SSO button not showing | Check `http://localhost:5000/api/auth/sso/status` |
| "Not configured" error | Verify `.env` has `SAML_ENTRY_POINT` and `SAML_CERT` |
| Redirect loop | Check ACS URL matches in Google Admin and `.env` |
| Certificate error | Remove headers and line breaks from certificate |
| User not created | Check backend logs, verify `SSO_DEFAULT_ROLE` is set |

## 📞 Test Endpoints

```bash
# Check SSO status
GET http://localhost:5000/api/auth/sso/status

# View SP metadata
GET http://localhost:5000/api/auth/saml/metadata

# Initiate SSO login (browser)
GET http://localhost:5000/api/auth/saml/login
```

## 🔐 Production Checklist

- [ ] Update `SAML_CALLBACK_URL` to production URL
- [ ] Update `FRONTEND_URL` to production URL
- [ ] Update ACS URL in Google Admin Console
- [ ] Enable HTTPS (set `NODE_ENV=production`)
- [ ] Test SSO flow on production
- [ ] Configure session timeout
- [ ] Set up monitoring/logging

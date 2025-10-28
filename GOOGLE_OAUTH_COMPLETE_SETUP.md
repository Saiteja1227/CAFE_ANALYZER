# 🔐 Complete Google OAuth Setup Guide

## The Issue
Currently, clicking "Sign in with Google" shows "Please wait..." but doesn't show the Google account selection popup. This happens because the Google OAuth consent screen needs proper configuration.

## ✅ Step-by-Step Complete Setup

### **Step 1: Google Cloud Console Project Setup**

1. **Go to Google Cloud Console**: https://console.cloud.google.com
2. **Create or Select Project**:
   - If you don't have a project: Click "New Project" → Name it "Cafe Analyzer" → Create
   - If you have a project: Select it from the dropdown

### **Step 2: Enable Required APIs**

1. **Go to**: APIs & Services → Library
2. **Search and Enable these APIs**:
   - ✅ Google Identity API
   - ✅ Google+ API
   - ✅ People API
   - ✅ Gmail API (optional, for email verification)

### **Step 3: Configure OAuth Consent Screen** (CRITICAL!)

1. **Go to**: APIs & Services → OAuth consent screen
2. **User Type**: Select **"External"** (unless you have Google Workspace)
3. **App Information**:
   ```
   App name: Cafe Analyzer
   User support email: [your-email@gmail.com]
   App logo: [optional - upload a logo]
   ```
4. **App domain** (optional but recommended):
   ```
   Application home page: http://localhost:8080
   Application privacy policy link: http://localhost:8080/privacy
   Application terms of service link: http://localhost:8080/terms
   ```
5. **Authorized domains**:
   ```
   localhost
   ```
6. **Developer contact information**:
   ```
   Email addresses: [your-email@gmail.com]
   ```
7. **Click "Save and Continue"**

### **Step 4: Add Scopes**

1. **Click "Add or Remove Scopes"**
2. **Select these scopes**:
   - ✅ `../auth/userinfo.email` - See your primary Google Account email address
   - ✅ `../auth/userinfo.profile` - See your personal info, including any personal info you've made publicly available
   - ✅ `openid` - Associate you with your personal info on Google
3. **Click "Update"** → **"Save and Continue"**

### **Step 5: Add Test Users** (VERY IMPORTANT!)

1. **Click "Add Users"**
2. **Add these email addresses**:
   ```
   saiteja062005@gmail.com
   [any other Gmail addresses you want to test with]
   ```
3. **Click "Save and Continue"**

### **Step 6: Review and Submit**

1. **Review all information**
2. **Click "Back to Dashboard"**
3. **Publishing status should show "Testing"**

### **Step 7: Create/Update OAuth 2.0 Credentials**

1. **Go to**: APIs & Services → Credentials
2. **If you don't have OAuth credentials**:
   - Click "Create Credentials" → "OAuth 2.0 Client ID"
   - Application type: **Web application**
   - Name: **Cafe Analyzer Web Client**
3. **If you have existing credentials** (your current Client ID):
   - Find: `631626492703-fjjruu36pkcgvde5pv4fja62um6sh9gs`
   - Click the **pencil icon** to edit

4. **Configure the credentials**:
   ```
   Authorized JavaScript origins:
   - http://localhost:8080
   - http://127.0.0.1:8080
   - http://localhost:5173
   - http://localhost:3000
   
   Authorized redirect URIs:
   - http://localhost:8080
   - http://localhost:8080/auth/callback
   - http://127.0.0.1:8080
   - http://127.0.0.1:8080/auth/callback
   ```
5. **Click "Save"**

### **Step 8: Wait for Propagation**

⏰ **IMPORTANT**: Google OAuth changes take **5-15 minutes** to propagate globally. Be patient!

### **Step 9: Test the Setup**

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Or use incognito mode**
3. **Go to**: http://localhost:8080
4. **Click "Sign in with Google"**

## 🎯 Expected Flow After Setup

When you click "Sign in with Google", you should see:

1. **Google popup opens** with:
   - "Sign in to continue to Cafe Analyzer"
   - Your profile picture and name (if signed in)
   - List of Google accounts on your device
   - "Use another account" option

2. **Account selection**:
   - Click on your account
   - Or click "Use another account" to enter email manually

3. **Email entry** (if using "Use another account"):
   - Enter your email address
   - Click "Next"

4. **Password/OTP entry**:
   - Enter password
   - Or enter OTP if 2FA is enabled
   - Click "Next"

5. **Permission consent** (first time only):
   - "Cafe Analyzer wants to access your Google Account"
   - Shows requested permissions (email, profile)
   - Click "Allow"

6. **Success**:
   - Popup closes
   - You're signed in to Cafe Analyzer
   - Redirected to main page

## 🚨 Common Issues & Solutions

### Issue: "This app isn't verified"
**Solution**: Click "Advanced" → "Go to Cafe Analyzer (unsafe)" for testing

### Issue: "Access blocked: This app's request is invalid"
**Solution**: Check that all URLs in authorized origins match exactly

### Issue: Still showing "Please wait..."
**Solutions**:
1. Make sure you're added as a test user
2. Wait 15 minutes for changes to propagate
3. Clear browser cache completely
4. Try incognito mode
5. Check browser console for errors

### Issue: "origin_mismatch"
**Solution**: Verify authorized JavaScript origins include your exact localhost URL

## 🔧 Quick Debug Steps

1. **Open browser developer tools** (F12)
2. **Go to Console tab**
3. **Click "Sign in with Google"**
4. **Check for any error messages**
5. **Common errors**:
   - `origin_mismatch` → Fix authorized origins
   - `access_denied` → Add yourself as test user
   - `invalid_client` → Check Client ID

## 📞 Still Not Working?

If you're still having issues:

1. **Double-check OAuth consent screen** is saved
2. **Verify you're added as test user**
3. **Confirm all URLs are correct** in authorized origins
4. **Wait the full 15 minutes** for propagation
5. **Try a different browser** or incognito mode

---

**Once this setup is complete, you'll get the full Google account selection experience with email entry, OTP verification, and proper sign-in flow!**
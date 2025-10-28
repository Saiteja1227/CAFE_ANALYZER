# 🔐 Google OAuth Setup Guide

## Current Issue
When clicking "Sign in with Google", you see "Please wait..." but no Google account selection popup appears. This happens because the Google OAuth consent screen needs proper configuration.

## ✅ Step-by-Step Setup

### 1. **Google Cloud Console Setup**

1. **Go to Google Cloud Console**: https://console.cloud.google.com
2. **Select or Create Project**: 
   - If you have a project, select it
   - If not, click "New Project" and create one

### 2. **Enable Required APIs**

1. **Go to APIs & Services > Library**
2. **Enable these APIs**:
   - Google Identity API
   - Google+ API (optional but recommended)
   - People API (for profile information)

### 3. **Configure OAuth Consent Screen** (CRITICAL STEP)

1. **Go to APIs & Services > OAuth consent screen**
2. **Choose User Type**:
   - **External** (for public use)
   - **Internal** (only if you have Google Workspace)
3. **Fill Required Information**:
   ```
   App name: Cafe Analyzer
   User support email: your-email@gmail.com
   Developer contact: your-email@gmail.com
   ```
4. **Add Authorized Domains**:
   ```
   localhost (for development)
   your-production-domain.com (for production)
   ```
5. **Add Scopes**:
   - `email`
   - `profile`
   - `openid`
6. **Add Test Users** (if app is in testing):
   - Add your Gmail addresses that you want to test with
   - Add any other test user emails

### 4. **Create OAuth 2.0 Credentials**

1. **Go to APIs & Services > Credentials**
2. **Click "Create Credentials" > OAuth 2.0 Client ID**
3. **Application Type**: Web application
4. **Name**: Cafe Analyzer Web Client
5. **Authorized JavaScript origins**:
   ```
   http://localhost:8080
   http://localhost:5173
   http://localhost:3000
   ```
6. **Authorized redirect URIs**:
   ```
   http://localhost:8080
   http://localhost:5173
   http://localhost:3000
   ```
7. **Copy the Client ID** and update your environment variables

### 5. **Update Environment Variables**

Your current Client ID is already configured:
```env
VITE_GOOGLE_CLIENT_ID=631626492703-fjjruu36pkcgvde5pv4fja62um6sh9gs.apps.googleusercontent.com
```

### 6. **Publish OAuth Consent Screen** (Important!)

1. **Go back to OAuth consent screen**
2. **Click "Publish App"** if you want it available to all users
3. **Or keep in Testing mode** and add specific test users

## 🚨 Common Issues & Solutions

### Issue 1: "Please wait..." with no popup
**Cause**: OAuth consent screen not configured or app in testing mode without test users
**Solution**: 
- Configure OAuth consent screen properly
- Add your email as a test user
- Or publish the app

### Issue 2: "This app isn't verified"
**Cause**: App is not verified by Google
**Solution**: 
- Click "Advanced" → "Go to Cafe Analyzer (unsafe)" for testing
- For production, submit for verification

### Issue 3: "redirect_uri_mismatch"
**Cause**: The redirect URI doesn't match what's configured
**Solution**: 
- Add all your development URLs to authorized redirect URIs
- Make sure URLs match exactly (including http/https)

### Issue 4: "access_blocked"
**Cause**: App is in testing mode and user is not added as test user
**Solution**: 
- Add user email to test users list
- Or publish the app

## 🔧 Testing the Setup

After completing the setup:

1. **Clear browser cache and cookies**
2. **Restart your development servers**
3. **Try Google Sign-In again**
4. **You should see**:
   - Google account selection popup
   - List of your Google accounts
   - Permission consent screen
   - Successful sign-in

## 📱 Expected Flow

1. **Click "Sign in with Google"**
2. **Google popup opens** showing:
   - "Choose an account" if multiple accounts
   - Account selection with profile pictures
   - "Continue as [Name]" button
3. **Permission screen** (first time):
   - "Cafe Analyzer wants to access your Google Account"
   - Shows requested permissions (email, profile)
   - "Allow" button
4. **Successful sign-in**:
   - Popup closes
   - User is signed in to your app
   - Redirected to main page

## 🛠️ Quick Fix for Testing

If you want to test immediately:

1. **Set OAuth consent screen to "External"**
2. **Add your Gmail as a test user**
3. **Don't publish yet** (keep in testing mode)
4. **Make sure all localhost URLs are in authorized origins**

## 📞 Still Having Issues?

If the popup still doesn't appear:

1. **Check browser console** for errors
2. **Verify Client ID** is correct in both frontend and backend
3. **Check if popup blockers** are enabled
4. **Try in incognito mode**
5. **Ensure OAuth consent screen is saved and configured**

---

**Note**: The most common issue is not configuring the OAuth consent screen properly or not adding test users when the app is in testing mode.
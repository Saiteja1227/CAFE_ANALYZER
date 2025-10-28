# 🌐 **MongoDB Atlas Setup Guide**

## 🎯 **Connect Your Cafe Analyzer to MongoDB Atlas**

### **Why MongoDB Atlas?**
- ✅ **Cloud-hosted** - Access from anywhere
- ✅ **Scalable** - Grows with your app
- ✅ **Secure** - Built-in security features
- ✅ **Free tier** - Perfect for getting started
- ✅ **Global** - Deploy worldwide

---

## 🚀 **Step-by-Step Setup**

### **Step 1: Create MongoDB Atlas Account**

1. **Go to [MongoDB Atlas](https://www.mongodb.com/atlas)**
2. **Click "Try Free"** and create an account
3. **Verify your email** address

### **Step 2: Create a Cluster**

1. **Choose "Build a Database"**
2. **Select "M0 Sandbox"** (Free tier)
3. **Choose your cloud provider** (AWS recommended)
4. **Select region** closest to your users
5. **Name your cluster** (e.g., "cafe-analyzer-cluster")
6. **Click "Create Cluster"**

### **Step 3: Configure Database Access**

1. **Go to "Database Access"** in the left sidebar
2. **Click "Add New Database User"**
3. **Choose "Password" authentication**
4. **Create credentials:**
   ```
   Username: cafeanalyzer
   Password: [Generate secure password]
   ```
5. **Set privileges to "Read and write to any database"**
6. **Click "Add User"**

### **Step 4: Configure Network Access**

1. **Go to "Network Access"** in the left sidebar
2. **Click "Add IP Address"**
3. **For development:** Click "Allow Access from Anywhere" (0.0.0.0/0)
4. **For production:** Add your specific IP addresses
5. **Click "Confirm"**

### **Step 5: Get Connection String**

1. **Go to "Database"** in the left sidebar
2. **Click "Connect"** on your cluster
3. **Choose "Connect your application"**
4. **Select "Node.js" and version "4.1 or later"**
5. **Copy the connection string** - it looks like:
   ```
   mongodb+srv://cafeanalyzer:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

## 🔧 **Configure Your App**

### **Step 1: Update Environment Variables**

Edit your `server/.env` file:

```env
# Replace with your actual Atlas connection string
MONGODB_URI=mongodb+srv://cafeanalyzer:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/cafe-finder?retryWrites=true&w=majority

# Update other settings
JWT_SECRET=your_super_secure_jwt_secret_here
PORT=3001
SESSION_SECRET=your_session_secret_here
CLIENT_URL=http://localhost:8081
NODE_ENV=development

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

**Important:** Replace `YOUR_PASSWORD` with your actual database user password!

### **Step 2: Test Connection**

```bash
cd server
npm run test-connection
```

You should see:
```
🔗 Connecting to MongoDB Atlas...
✅ MongoDB Atlas Connected: cluster0-shard-00-02.xxxxx.mongodb.net
📊 Database: cafe-finder
```

### **Step 3: Setup Sample Data**

```bash
cd server
npm run setup-atlas
```

This will:
- ✅ Create sample cafes with real locations
- ✅ Create demo user accounts
- ✅ Add sample reviews and ratings
- ✅ Set up proper database indexes

---

## 🧪 **Test Your Setup**

### **Start Your Servers:**

```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend  
npm run dev
```

### **Test the App:**

1. **Go to:** http://localhost:8081/
2. **Login with demo account:**
   - Email: `demo@cafeanalyzer.com`
   - Password: `demo123456`
3. **Test features:**
   - Search for cafes
   - View cafe details
   - Add to favorites
   - Write reviews

---

## 🌍 **Production Deployment**

### **Environment Variables for Production:**

```env
# Production Atlas connection
MONGODB_URI=mongodb+srv://cafeanalyzer:PROD_PASSWORD@cluster0.xxxxx.mongodb.net/cafe-finder-prod?retryWrites=true&w=majority

# Secure secrets
JWT_SECRET=super_secure_production_jwt_secret_here
SESSION_SECRET=super_secure_session_secret_here

# Production settings
NODE_ENV=production
CLIENT_URL=https://your-domain.com
PORT=3001

# Google OAuth production credentials
GOOGLE_CLIENT_ID=your_production_google_client_id
GOOGLE_CLIENT_SECRET=your_production_google_client_secret
```

### **Security Best Practices:**

1. **Use different databases** for dev/staging/production
2. **Rotate passwords** regularly
3. **Limit IP access** to specific addresses in production
4. **Enable MongoDB Atlas monitoring** and alerts
5. **Set up automated backups**

---

## 📊 **MongoDB Atlas Dashboard**

### **Monitor Your App:**

1. **Go to your Atlas dashboard**
2. **Click on your cluster**
3. **View metrics:**
   - Connection count
   - Operations per second
   - Data size
   - Network traffic

### **Useful Features:**

- **Real-time Performance Advisor**
- **Query Profiler**
- **Index suggestions**
- **Automated backups**
- **Point-in-time recovery**

---

## 🔍 **Troubleshooting**

### **Common Issues:**

#### **Authentication Failed**
```
💡 Solutions:
- Check username/password in connection string
- Verify user has correct permissions
- Ensure user exists in Database Access
```

#### **Network Timeout**
```
💡 Solutions:
- Check Network Access whitelist
- Verify your IP address is allowed
- Try "Allow Access from Anywhere" for testing
```

#### **Database Not Found**
```
💡 Solutions:
- Database will be created automatically on first write
- Check database name in connection string
- Run setup-atlas script to populate data
```

#### **Connection String Issues**
```
💡 Solutions:
- Ensure password doesn't contain special characters
- URL encode special characters if needed
- Check cluster name matches your Atlas cluster
```

---

## 🎉 **Success Checklist**

- [ ] MongoDB Atlas cluster created
- [ ] Database user configured with proper permissions
- [ ] Network access configured (IP whitelist)
- [ ] Connection string updated in .env file
- [ ] Connection test passes
- [ ] Sample data loaded successfully
- [ ] App connects and functions properly
- [ ] Demo login works
- [ ] Cafe search and features work

---

## 🚀 **Next Steps**

Once connected to Atlas:

1. **Deploy your backend** to a cloud service (Railway, Render, Heroku)
2. **Deploy your frontend** to Vercel, Netlify, or similar
3. **Configure production environment** variables
4. **Set up monitoring** and alerts
5. **Launch publicly!**

**Your Cafe Analyzer is now powered by MongoDB Atlas and ready for global deployment!** 🌍☕

---

## 📞 **Need Help?**

- **MongoDB Atlas Documentation:** https://docs.atlas.mongodb.com/
- **Connection Troubleshooting:** https://docs.atlas.mongodb.com/troubleshoot-connection/
- **Security Best Practices:** https://docs.atlas.mongodb.com/security/
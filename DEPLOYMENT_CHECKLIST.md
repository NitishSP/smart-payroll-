# ✅ Production Deployment Checklist

## Pre-Deployment (Development)

### 1. Environment Setup ✅
- [x] `.env.development` configured
- [x] MongoDB running locally
- [x] All dependencies installed (`npm install`)
- [x] Server starts without errors (`npm run dev`)
- [x] Health check accessible (`http://localhost:5000/health`)

### 2. Testing ✅
- [ ] Update Postman base_url to `http://localhost:5000/api/v1`
- [ ] Test authentication endpoints (login, register)
- [ ] Test employee CRUD operations
- [ ] Test attendance clock-in/out
- [ ] Test leave application
- [ ] Test payroll generation
- [ ] Test PF/ESIC ECR generation
- [ ] Test ticket creation
- [ ] Verify all logs working properly

### 3. Code Review ✅
- [x] No console.log in production code (use logger)
- [x] Error handling in all async functions
- [x] Input validation on all endpoints
- [x] Sensitive data not logged
- [x] No hardcoded secrets

---

## Production Deployment

### 1. Environment Configuration ⚠️
```bash
# Required in .env.production

# CRITICAL - Change these!
JWT_SECRET=<generate-strong-32-character-secret>
JWT_REFRESH_SECRET=<generate-different-32-character-secret>

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname

# Email (Gmail example)
EMAIL_USER=your-company-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password

# Twilio (if using SMS/WhatsApp)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Security
CORS_ORIGIN=https://your-frontend-domain.com
FRONTEND_URL=https://your-frontend-domain.com

# Features
ENABLE_EMAIL=true
ENABLE_SMS=true  # or false
ENABLE_WHATSAPP=true  # or false
LOG_FILE=true
```

### 2. Database Setup
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with read/write permissions
- [ ] IP whitelist configured (or 0.0.0.0/0 for allow all)
- [ ] Connection string tested
- [ ] Indexes created (automatic on first run)
- [ ] Backup schedule configured

### 3. Email Service
#### Gmail Setup
- [ ] Google account 2FA enabled
- [ ] App password generated
- [ ] Test email send working

#### SendGrid (Alternative)
- [ ] SendGrid account created
- [ ] API key generated
- [ ] Domain verification completed
- [ ] Update EMAIL_HOST and EMAIL_PASSWORD

### 4. SMS/WhatsApp (Optional)
- [ ] Twilio account created
- [ ] Phone number purchased
- [ ] WhatsApp Business approved (if needed)
- [ ] Credentials added to .env.production
- [ ] Test message sent successfully

### 5. Cloud File Storage (Frontend)
- [ ] Cloudinary account created (or AWS S3)
- [ ] Upload presets configured
- [ ] Frontend integrated with cloud storage
- [ ] Backend updated to accept URLs
- [ ] Test file upload flow

### 6. Server Setup
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone repository
git clone <your-repo-url>
cd server

# Install dependencies (production only)
npm install --production

# Set environment
export NODE_ENV=production
```

### 7. Security Configuration
- [ ] Strong JWT secrets (32+ characters, random)
- [ ] HTTPS/SSL certificate installed
- [ ] CORS restricted to frontend domain only
- [ ] Rate limiting enabled
- [ ] Firewall configured (ports 22, 443, 80 only)
- [ ] SSH key-based authentication
- [ ] Disable root login
- [ ] Environment variables never committed

### 8. Nginx Configuration (Reverse Proxy)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 9. SSL Certificate
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.yourdomain.com
```

### 10. Start Application
```bash
# Using PM2 (Recommended)
pm2 start server.js --name payroll-api
pm2 startup
pm2 save

# Monitor
pm2 status
pm2 logs payroll-api
pm2 monit
```

### 11. Health Checks
- [ ] Health endpoint accessible: `https://api.yourdomain.com/health`
- [ ] Database connection: `"database": "connected"`
- [ ] API version correct: `"version": "v1"`
- [ ] Environment: `"environment": "production"`

### 12. Monitoring Setup
```bash
# View logs
pm2 logs payroll-api

# Restart on changes
pm2 restart payroll-api

# Stop
pm2 stop payroll-api

# Delete
pm2 delete payroll-api
```

---

## Post-Deployment

### 1. Testing in Production
- [ ] Login with test account
- [ ] Create employee
- [ ] Clock in attendance
- [ ] Generate payroll
- [ ] Generate PF/ESIC ECR
- [ ] Verify emails sent
- [ ] Check logs for errors
- [ ] Test all critical endpoints

### 2. Performance Checks
- [ ] API response times acceptable (<500ms)
- [ ] Database queries optimized
- [ ] No memory leaks (monitor with PM2)
- [ ] CPU usage normal (<50%)
- [ ] Log files rotating properly

### 3. Security Audit
```bash
# Check for vulnerabilities
npm audit

# Fix if possible
npm audit fix

# Check SSL
curl https://api.yourdomain.com/health

# Test rate limiting
# (Should fail after 100 requests in 15 minutes)
```

### 4. Backup Strategy
- [ ] MongoDB Atlas automatic backups enabled
- [ ] Log rotation configured (14-30 days)
- [ ] Database backup schedule set
- [ ] Disaster recovery plan documented

### 5. Documentation
- [ ] API documentation updated
- [ ] Environment variables documented
- [ ] Deployment process documented
- [ ] Emergency contacts listed
- [ ] Runbook for common issues

---

## Monitoring & Maintenance

### Daily
- [ ] Check PM2 status: `pm2 status`
- [ ] Review error logs: `pm2 logs payroll-api --err`
- [ ] Check disk space: `df -h`
- [ ] Monitor database connections

### Weekly
- [ ] Review all logs
- [ ] Check server resources (CPU, RAM, Disk)
- [ ] Verify backups working
- [ ] Test critical endpoints
- [ ] Review security logs

### Monthly
- [ ] Update dependencies: `npm update`
- [ ] Security audit: `npm audit`
- [ ] Review and archive old logs
- [ ] Performance optimization review
- [ ] Disaster recovery drill

---

## Troubleshooting

### Server Won't Start
```bash
# Check logs
pm2 logs payroll-api --err

# Check environment
echo $NODE_ENV

# Verify .env.production exists
ls -la .env.production

# Test MongoDB connection
mongosh "mongodb+srv://..."
```

### Database Connection Failed
```bash
# Check MongoDB Atlas
- Verify IP whitelist
- Check database user permissions
- Test connection string
- Check network access

# Check logs
tail -f logs/error-$(date +%Y-%m-%d).log
```

### API Endpoints Not Working
```bash
# Verify API version
curl https://api.yourdomain.com/health

# Check routes
# Should be /api/v1/auth/login (not /api/auth/login)
```

### High Memory Usage
```bash
# Restart PM2
pm2 restart payroll-api

# Check for memory leaks
pm2 monit

# Review database queries
# Add indexes if needed
```

### Logs Not Rotating
```bash
# Check logger config
cat config/logger.js

# Verify LOG_FILE=true
env | grep LOG

# Check logs directory permissions
ls -la logs/
```

---

## Emergency Procedures

### Critical Error
1. Check logs: `pm2 logs payroll-api --err`
2. Check health: `curl https://api.yourdomain.com/health`
3. Restart if needed: `pm2 restart payroll-api`
4. Rollback if necessary: `git checkout previous-commit`

### Database Down
1. Check MongoDB Atlas status
2. Verify connection string
3. Check IP whitelist
4. Contact MongoDB support if needed

### High Traffic (DDoS)
1. Check rate limiting active
2. Review nginx logs
3. Increase rate limits if legitimate traffic
4. Consider Cloudflare protection

---

## Success Criteria

### ✅ Deployment Successful When:
- [ ] Health endpoint returns 200 OK
- [ ] Database connected
- [ ] All API endpoints working
- [ ] Authentication functional
- [ ] Payroll generation works
- [ ] PF/ESIC ECR generated correctly
- [ ] Emails sending
- [ ] Logs being written
- [ ] PM2 monitoring active
- [ ] SSL certificate valid
- [ ] No errors in production logs
- [ ] Performance acceptable (<500ms response)

---

## Quick Reference

### Useful Commands
```bash
# PM2 Management
pm2 start server.js --name payroll-api
pm2 restart payroll-api
pm2 stop payroll-api
pm2 logs payroll-api
pm2 monit
pm2 status

# View Logs
tail -f logs/combined-$(date +%Y-%m-%d).log
tail -f logs/error-$(date +%Y-%m-%d).log

# Database
mongosh "mongodb+srv://..."

# Nginx
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx

# SSL Certificate Renewal
sudo certbot renew
```

### Important Files
```
.env.production       - Production environment variables
logs/                 - Application logs
server.js             - Main application entry
config/index.js       - Configuration management
config/logger.js      - Logging configuration
```

### Support Contacts
- MongoDB Atlas: https://cloud.mongodb.com
- Twilio Support: https://www.twilio.com/support
- Cloudinary: https://support.cloudinary.com
- PM2 Docs: https://pm2.keymetrics.io/

---

**Last Updated**: November 1, 2025  
**Version**: 2.0.0  
**Status**: ✅ Production-Ready

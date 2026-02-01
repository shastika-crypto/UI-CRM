# 🌐 Custom Domain Setup for TECHJAYS CRM

## Option 1: Free Subdomain (Easiest)
Use GitHub's default: `your-username.github.io/techjays-crm/`

## Option 2: Custom Domain (Professional)

### Step 1: Choose Your Domain
Examples:
- `crm.techjays.com`
- `dashboard.techjays.com` 
- `analytics.techjays.com`
- `techjays-crm.com`

### Step 2: Get a Domain (If you don't have one)
**Free Options:**
- Freenom (.tk, .ml, .ga, .cf)
- Netlify (.netlify.app subdomain)

**Paid Options:**
- GoDaddy ($10-15/year)
- Namecheap ($9-12/year)
- Google Domains ($12/year)

### Step 3: Configure DNS
1. Go to your domain registrar
2. Add these DNS records:
   ```
   Type: CNAME
   Name: crm (or your subdomain)
   Value: your-username.github.io
   TTL: 3600
   ```

### Step 4: Update GitHub Pages
1. Go to repository Settings → Pages
2. Under "Custom domain", enter: `crm.techjays.com`
3. Click "Save"
4. Upload CNAME file to repository root

### Step 5: Enable HTTPS
Wait a few minutes, then:
- Check "Enforce HTTPS" in GitHub Pages settings
- Your site will be available at: `https://crm.techjays.com`

## 🎯 Professional Result
Your CRM Dashboard will be accessible at:
- `https://crm.techjays.com`
- Professional branded URL
- SSL certificate included
- Perfect for sharing with clients

## ⚡ Quick Setup
For fastest setup, use Netlify:
1. Deploy to Netlify
2. Click "Domain settings" → "Add custom domain"
3. Enter your domain
4. Follow DNS instructions
5. Live in minutes!

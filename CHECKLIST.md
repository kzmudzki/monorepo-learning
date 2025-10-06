# ✅ Deployment Checklist

Use this checklist when you're ready to deploy to production.

---

## 🔐 Security Checklist

### Environment Variables
- [ ] Change `PAYLOAD_SECRET` to a strong random string
- [ ] Use production Stripe keys (not test keys)
- [ ] Set up Stripe webhook with production URL
- [ ] Rotate all API keys before launch
- [ ] Never commit `.env` files to git

### Access Control
- [ ] Test that users can't see other users' purchases
- [ ] Verify creators can only edit their own courses
- [ ] Confirm admins can approve/reject courses
- [ ] Test video access control (must purchase first)

---

## 🗄️ Database Checklist

- [ ] Set up production PostgreSQL database
- [ ] Enable SSL connection
- [ ] Set up automated backups
- [ ] Test database connection from Payload
- [ ] Add database connection pooling

---

## 💳 Stripe Checklist

### Setup
- [ ] Create production Stripe account
- [ ] Get production API keys
- [ ] Set up webhook endpoint in Stripe dashboard
- [ ] Add webhook URL: `https://yourdomain.com/api/payments/webhook`
- [ ] Copy webhook signing secret
- [ ] Add webhook secret to environment variables

### Test
- [ ] Test checkout flow with real card
- [ ] Verify purchase record created in Payload
- [ ] Test webhook receives events
- [ ] Verify refund flow works
- [ ] Check email receipts (if configured)

---

## 🎥 Cloudflare Stream Checklist

### Setup
- [ ] Sign up for Cloudflare Stream
- [ ] Get Account ID
- [ ] Create API token with Stream permissions
- [ ] Generate signing key
- [ ] Get customer code
- [ ] Add all credentials to environment variables

### Test
- [ ] Test video upload via API
- [ ] Verify signed URLs work
- [ ] Test video access control
- [ ] Check video playback on different devices
- [ ] Test unsigned URLs are blocked

---

## 🚀 Deployment Checklist

### Next.js (Vercel)

- [ ] Push code to GitHub
- [ ] Connect repository to Vercel
- [ ] Set environment variables in Vercel dashboard:
  - [ ] `NEXT_PUBLIC_PAYLOAD_URL`
  - [ ] `PAYLOAD_API_KEY`
  - [ ] `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - [ ] `STRIPE_SECRET_KEY`
  - [ ] `STRIPE_WEBHOOK_SECRET`
  - [ ] `CLOUDFLARE_ACCOUNT_ID`
  - [ ] `CLOUDFLARE_API_TOKEN`
  - [ ] `CLOUDFLARE_STREAM_SIGNING_KEY`
  - [ ] `CLOUDFLARE_CUSTOMER_CODE`
  - [ ] `NEXT_PUBLIC_URL`
- [ ] Deploy to production
- [ ] Test production URL loads

### Payload CMS (Railway)

- [ ] Create new Railway project
- [ ] Add PostgreSQL database
- [ ] Copy database connection string
- [ ] Deploy Payload CMS
- [ ] Set environment variables in Railway:
  - [ ] `DATABASE_URI`
  - [ ] `PAYLOAD_SECRET`
  - [ ] `PAYLOAD_PORT` (usually 3000 on Railway)
  - [ ] `PAYLOAD_URL` (your Railway app URL)
  - [ ] `CORS_ORIGIN` (your Vercel URL)
- [ ] Test admin panel loads
- [ ] Create first admin user

---

## 🔗 Integration Checklist

### Connect Next.js to Payload

- [ ] Update `NEXT_PUBLIC_PAYLOAD_URL` in Vercel to Railway URL
- [ ] Generate Payload API key in admin panel
- [ ] Add API key to Vercel environment
- [ ] Test Next.js can fetch from Payload
- [ ] Verify CORS is configured correctly

### Connect Stripe Webhook

- [ ] Update webhook URL in Stripe dashboard to production URL
- [ ] Test webhook with Stripe CLI forwarding first
- [ ] Deploy and test with real webhook events
- [ ] Monitor webhook logs in Stripe dashboard

---

## 🧪 Testing Checklist

### Manual Testing

#### User Flow
- [ ] User can browse courses
- [ ] User can view course details
- [ ] User can purchase a course
- [ ] User receives purchase confirmation
- [ ] User can watch videos after purchase
- [ ] User cannot watch videos without purchase

#### Creator Flow
- [ ] Creator can log in to Payload admin
- [ ] Creator can create new course
- [ ] Creator can upload videos (via Cloudflare)
- [ ] Creator can add videos to courses
- [ ] Creator can edit own courses
- [ ] Creator cannot edit others' courses

#### Admin Flow
- [ ] Admin can approve/reject courses
- [ ] Admin can manage all users
- [ ] Admin can view all purchases
- [ ] Admin can change user roles
- [ ] Admin can delete content if needed

---

## 📊 Monitoring Checklist

### Set Up Monitoring

- [ ] Add error tracking (Sentry, LogRocket)
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)
- [ ] Enable Vercel analytics
- [ ] Monitor Stripe dashboard for failed payments
- [ ] Check Railway logs for Payload errors

### Metrics to Track

- [ ] Page load times
- [ ] API response times
- [ ] Stripe conversion rate
- [ ] Video buffering issues
- [ ] Database query performance
- [ ] Error rates

---

## 📱 Performance Checklist

- [ ] Optimize images (use Next.js Image component)
- [ ] Enable gzip/brotli compression
- [ ] Set up CDN for static assets
- [ ] Test on mobile devices
- [ ] Check Lighthouse scores
- [ ] Optimize video encoding (Cloudflare handles this)
- [ ] Add loading states to API calls

---

## 📧 Email Checklist (Optional)

If you want to send emails:

- [ ] Sign up for Resend/SendGrid
- [ ] Create email templates
- [ ] Add email sending to webhook handler
- [ ] Test purchase confirmation emails
- [ ] Test welcome emails
- [ ] Add unsubscribe link

---

## 📄 Legal Checklist

- [ ] Add Terms of Service
- [ ] Add Privacy Policy
- [ ] Add Refund Policy
- [ ] Add Cookie consent (if needed)
- [ ] Add GDPR compliance (if EU customers)
- [ ] Display business information in footer

---

## 🐛 Debug Checklist

If something's not working:

### Next.js Issues
- [ ] Check Vercel deployment logs
- [ ] Verify all environment variables are set
- [ ] Test API routes with curl/Postman
- [ ] Check browser console for errors
- [ ] Look at Network tab in DevTools

### Payload Issues
- [ ] Check Railway logs
- [ ] Verify database connection
- [ ] Test Payload API directly with curl
- [ ] Check CORS configuration
- [ ] Verify admin panel loads

### Stripe Issues
- [ ] Check Stripe dashboard logs
- [ ] Verify webhook signature
- [ ] Test with Stripe CLI first
- [ ] Check webhook is receiving events
- [ ] Verify test mode vs. live mode

### Cloudflare Issues
- [ ] Verify API token has correct permissions
- [ ] Check video has finished processing
- [ ] Test signing key is correct
- [ ] Verify customer code matches account
- [ ] Check video URL directly in browser

---

## 🎉 Launch Checklist

### Pre-Launch

- [ ] Complete all above checklists
- [ ] Test full user journey 3 times
- [ ] Have friend test the entire flow
- [ ] Prepare launch announcement
- [ ] Set up customer support (email/chat)

### Launch Day

- [ ] Monitor error logs closely
- [ ] Check Stripe dashboard for purchases
- [ ] Watch for any 500 errors
- [ ] Be available for support
- [ ] Celebrate! 🎉

### Post-Launch

- [ ] Monitor for 24 hours
- [ ] Fix any critical bugs immediately
- [ ] Gather user feedback
- [ ] Plan next features
- [ ] Set up automated backups

---

## 📊 Ongoing Maintenance

### Daily
- [ ] Check error logs
- [ ] Monitor uptime
- [ ] Respond to support requests

### Weekly
- [ ] Review analytics
- [ ] Check for failed payments
- [ ] Update course approvals (if any)
- [ ] Backup database manually

### Monthly
- [ ] Update dependencies (`npm update`)
- [ ] Review security advisories
- [ ] Check cost optimization
- [ ] Analyze user metrics
- [ ] Plan feature improvements

---

**Print this checklist and check off items as you complete them!** ✅


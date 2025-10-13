# Trackly Website Deployment Guide

## Quick Deployment Options

### Option 1: Vercel (Recommended - Easiest)

Vercel provides the best experience for Astro deployments with automatic builds and deployments.

#### Steps:

1. **Push to GitHub**
   ```bash
   cd website
   git init
   git add .
   git commit -m "Initial website commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign in with GitHub
   - Click "Import Project"
   - Select your Trackly repository
   - Vercel will auto-detect Astro settings
   - Click "Deploy"

3. **Done!**
   - Your site will be live at `https://your-project.vercel.app`
   - Every push to main will auto-deploy

#### Custom Domain (Optional):
- In Vercel dashboard, go to Settings → Domains
- Add your custom domain (e.g., `trackly.app`)
- Follow DNS configuration instructions

---

### Option 2: Netlify

#### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub and select your repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Click "Deploy site"

3. **Done!**
   - Your site will be live at `https://your-project.netlify.app`

---

### Option 3: GitHub Pages

#### Steps:

1. **Create GitHub Actions Workflow**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
      
      - name: Install dependencies
        run: |
          cd website
          npm install
      
      - name: Build
        run: |
          cd website
          npm run build
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./website/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

2. **Enable GitHub Pages**
   - Go to your repository settings
   - Navigate to Pages
   - Source: GitHub Actions
   - Save

3. **Push and Deploy**
   ```bash
   git add .
   git commit -m "Add GitHub Pages deployment"
   git push
   ```

4. **Done!**
   - Your site will be at `https://<username>.github.io/<repo-name>/`

---

### Option 4: Cloudflare Pages

#### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy to Cloudflare Pages**
   - Go to [pages.cloudflare.com](https://pages.cloudflare.com)
   - Click "Create a project"
   - Connect to GitHub and select your repository
   - Build settings:
     - Framework preset: Astro
     - Build command: `npm run build`
     - Build output directory: `dist`
   - Click "Save and Deploy"

3. **Done!**
   - Your site will be live at `https://your-project.pages.dev`

---

## Testing Before Deployment

Always test your production build locally before deploying:

```bash
cd website
npm run build
npm run preview
```

Visit `http://localhost:4321` to test the production build.

---

## Environment Variables

If you need to add environment variables (for analytics, etc.):

### Vercel:
- Go to Project Settings → Environment Variables
- Add variables and redeploy

### Netlify:
- Go to Site Settings → Environment Variables
- Add variables and trigger a redeploy

### GitHub Pages:
- Add to repository secrets
- Reference in the workflow file

---

## Custom Domain Setup

### DNS Configuration (General):

For `trackly.app`:

**A Records:**
```
Type: A
Name: @
Value: [hosting-provider-ip]
```

**CNAME Record:**
```
Type: CNAME
Name: www
Value: your-project.vercel.app (or netlify, cloudflare, etc.)
```

**Specific Instructions:**
- Vercel: Settings → Domains → Add Domain → Follow instructions
- Netlify: Site Settings → Domain Management → Add custom domain
- Cloudflare Pages: Custom domains → Set up custom domain

---

## Performance Tips

1. **Image Optimization**: Add actual optimized screenshots (WebP format)
2. **Analytics**: Add Plausible, Fathom, or Simple Analytics (privacy-friendly)
3. **SEO**: Update meta descriptions and Open Graph images
4. **Sitemap**: Astro generates this automatically at `/sitemap-index.xml`

---

## Monitoring

- **Vercel**: Built-in analytics available
- **Netlify**: Analytics available in paid plans
- **Self-hosted**: Use Plausible or Umami for privacy-friendly analytics

---

## SSL/HTTPS

All recommended providers (Vercel, Netlify, Cloudflare, GitHub Pages) provide free SSL certificates automatically. No configuration needed!

---

## Support

For deployment issues, check:
- Astro Docs: https://docs.astro.build/en/guides/deploy/
- Vercel Astro Guide: https://vercel.com/guides/deploying-astro-with-vercel
- Netlify Astro Guide: https://docs.netlify.com/integrations/frameworks/astro/

---

## Recommended: Vercel

For the best experience with:
- Zero configuration
- Automatic deployments
- Excellent performance
- Free SSL
- Custom domains
- Analytics

**Use Vercel** ✨

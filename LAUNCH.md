# CVfoundry v5 release guide

## Choose a deployment

Use the same source for both platforms. The generated site is static. Once hosted, it runs without your laptop. There is no server database, login service or paid AI dependency. Keep one primary public origin. Editor drafts are local to each browser and origin.

Before moving an existing site, use Profile options to save a backup. Drafts from v4 on the same origin still use the original IndexedDB database. A backup covers the profile, excluding design settings, tailored versions and the job description.

### Cloudflare Pages with Git

1. Extract CVcraft-v5-Source.zip and push the extracted files to a Git repository. Place package.json at the repository root. Keep package-lock.json and public/shots in Git. Do not upload node_modules, out or .next.
2. Open Workers & Pages in the Cloudflare dashboard. Create a Pages project and connect the repository. Use Pages rather than a Worker deployment.
3. Select the production branch. Set the build command to `npm run build`, output folder to `out` and build variable `NODE_VERSION` to `24`. Use a static export or custom configuration. No adapter or server runtime is required.
4. Deploy. Check the home page, /templates/ and /guides/ on the assigned domain. Rebuild after updating any public variables.
5. For an AdSense launch, use a site address you control that AdSense accepts. If your hosting subdomain is ineligible, connect an eligible domain before requesting review. Domain registration may cost money.

### Cloudflare Pages direct upload

CVcraft-v5-Cloudflare.zip contains the prebuilt site with ads off. For a demo, create a Pages Direct Upload project and upload this ZIP. The root contains index.html. Do not upload the source ZIP. You cannot change build-time settings in a compiled ZIP. To enable ads, build the source with your variables and upload the contents of out again. Direct Upload projects cannot switch to Git integration in place. Start with Git for regular changes.

### Vercel

1. Choose a plan suitable for the intended use. For an ad-supported business, use a commercial plan. Hobby is limited to personal or noncommercial use.
2. Import the same source repository as a new Vercel project. Set Root Directory to the folder containing package.json. The included vercel.json selects a static build, equivalent to the Other preset. Use Node 24.x, install with `npm ci`, build with `npm run build` and serve `out`.
3. Set environment variables separately for production and preview. Keep ads disabled for previews. Deploy, then check the generated URL. Redeploy after changes. Keep the same public origin if upgrading an existing project.

## AdSense checklist

The editor, downloadable files and exported websites contain no ad units. Two responsive display positions appear on each of /guides/ and /templates/ after permission. They are separate from download and navigation controls. Keep Auto ads disabled on this origin to preserve that separation.

1. Provide a monitored support address, review the privacy copy in app/guides/page.tsx for your practices and publish the site. During review, leave NEXT_PUBLIC_ADS_ENABLED=false.
2. Add your site in AdSense. Copy the real ca-pub- ID, including the prefix, into NEXT_PUBLIC_ADSENSE_CLIENT_ID. Set NEXT_PUBLIC_SUPPORT_EMAIL. Rebuild. Use the Google account meta tag for verification. Check the public /ads.txt file matches your publisher record and submit for review. A site must be approved before ads can serve.
3. Once approved, create two responsive display units. Set NEXT_PUBLIC_ADSENSE_FEED_SLOT and NEXT_PUBLIC_ADSENSE_BANNER_SLOT to the corresponding numeric unit IDs. These are public values. Never put passwords or secret keys into NEXT_PUBLIC variables.
4. Integrate your chosen consent provider on the two public routes. Use a Google-certified CMP where required, including for applicable EEA, UK and Swiss traffic. If the provider supplies a single HTTPS loader URL, NEXT_PUBLIC_CONSENT_SCRIPT_URL loads it when the ad settings are enabled. If provider-specific configuration, an inline snippet or callbacks are required, connect them in app/guides/Ad.tsx. A URL alone does not grant permission. Make consent choices accessible for later changes. A provider must persist the decision and handle any applicable consent signals.
5. Have the provider's confirmed advertising permission callback run the following code only where consent and other applicable requirements allow ads.

```js
window.cvcraftAdsAllowed = true;
window.dispatchEvent(new Event("cvcraft:ads-granted"));
```

After the provider saves a withdrawal, clear the permission and notify the page. The ad component reloads to remove active scripts. Do not regrant permission on reload unless confirmed by the provider.

```js
window.cvcraftAdsAllowed = false;
window.dispatchEvent(new Event("cvcraft:ads-revoked"));
```

6. Set NEXT_PUBLIC_ADS_ENABLED=true and rebuild with all settings in place. Check network requests with consent refused and granted. Without a permission callback, ads stay off. Do not simulate consent in production or click your own ads. Review site approval and policy notices in your account. Revenue and approval are not guaranteed.
7. The prebuilt ZIP does not include account-specific settings. To build locally, copy .env.example to .env.local and set public values. Run `npm ci`, `npm test` and `npm run build`. Next.js reads .env.local, but prepare.cjs runs before Next.js. Export NEXT_PUBLIC_ADSENSE_CLIENT_ID in the shell too so that ads.txt is generated.

## Check before sharing

- Try the site on a physical phone and desktop. Check touch controls and performance on integrated graphics. WebGL performance depends on the device. The text view is the fallback.
- Test an example first. Open a PDF, edit a Word file, download a site ZIP and extract it. Keep all assets next to index.html. Test project and contact links.
- Review exported personal data. A public site exposes information included in its HTML even when a profile field is outside the initial view.
- Confirm HTTPS, the consent flow, mobile ad spacing and support links. Keep a previous deployment available for rollback.

## Official references

- [Cloudflare static Next.js deployment](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [Cloudflare direct upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Vercel terms](https://vercel.com/legal/terms)
- [Google site verification](https://support.google.com/adsense/answer/12131223)
- [Google consent requirements](https://support.google.com/adsense/answer/13554116)

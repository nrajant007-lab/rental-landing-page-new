# Publish to cPanel

1. Extract the upload ZIP directly into `/home/metsnepa/www.rental.metsnepal.com` (not into an extra subfolder). Preserve cPanel's `.htaccess` and `node_modules` virtual-environment link.
2. Set the Node.js application to Production, URL `rental.metsnepal.com` with an empty path, and startup file `server.cjs`. Prefer Node.js 22 or newer when available.
3. Set the server-only variables from `.env.example` in cPanel's Environment variables section. The ZIP intentionally excludes credentials. Set `GOOGLE_SHEET_TAB` to `order`; the app also recognizes a single matching tab named `orders`. `GOOGLE_PRIVATE_KEY` accepts the PEM itself or the complete JSON private_key field. Never upload `.env.local` into the public folder or prefix secrets with `NEXT_PUBLIC_`.
4. In cPanel Terminal, activate the virtual environment using the exact command displayed in your Node.js application screen, then run `npm install --include=dev` followed by `npm run build`. Build on the Linux hosting server; do not upload Windows node_modules or .next.
5. Save the application settings and click Restart. Check `rental.metsnepal.com` and `/checkout` over HTTPS. Ensure `www.rental.metsnepal.com` DNS points to the same cPanel app if you want both hostnames. Complete a test order only with details and inboxes you control, then verify the sheet row and both emails.

If the build again fails with `EAGAIN` or resource-limit errors, stop retrying and ask the host to raise the limits or move the app to a VPS. A Next.js app with server-side Google Sheets and email integrations needs a persistent Node.js runtime; static hosting will not run the order API. If no Terminal is available, ask the host to run the two commands in step 4 inside this application's virtual environment. The Run NPM Install button alone does not create the production build.

Do not remove the domain, change other domains, or upload `.env.local` into a publicly served folder.

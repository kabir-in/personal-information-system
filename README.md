# Personal Information System (PIS)

A responsive, browser-based Personal Information System academic project. It helps organise personal profiles in one place.

## Features
- Dashboard with record, email and phone summaries
- Add, view, search, edit and delete personal records
- Organise records into Family, Friends, Work and Other categories
- Responsive desktop sidebar and mobile bottom navigation
- JSON backup export and import
- CSV export for spreadsheet use
- Data stored locally in the browser using localStorage

## Run locally
Open `index.html` in a modern browser. No build tools or server are required.

## Publish with GitHub Pages
1. Upload `index.html`, `styles.css`, `app.js` and `README.md` to the repository root.
2. In GitHub, open **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Open the published GitHub Pages URL after deployment completes.

## Data and privacy
This is a front-end academic project. Records are stored in the current browser's localStorage. They are not automatically synced to a server or shared between devices. Clearing browser data may remove saved records, so export JSON backups regularly. Avoid entering passwords, bank details or highly sensitive personal information.

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage API

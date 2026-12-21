# planting with Adrish — Plant Encyclopedia

A responsive, free-to-host plant discovery website.

## Files
- `index.html` — website structure
- `style.css` — colorful garden-inspired styling
- `script.js` — search, GBIF catalogue integration, and plant detail guides

## Run it
Open `index.html` in a browser. For best results, publish it on GitHub Pages or another static host. The catalogue search requires an internet connection because it uses the public GBIF API.

## Publish with GitHub Pages
1. Open your GitHub repository.
2. Choose **Add file → Upload files**.
3. Upload `index.html`, `style.css`, and `script.js` (or upload the ZIP contents after extracting).
4. Commit the files to the `main` branch.
5. Open **Settings → Pages**.
6. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
7. Wait for GitHub to publish the site. Your website address will appear in the Pages section.

## Important data note
The live catalogue search uses the GBIF Species API and can search a very large global taxonomic catalogue. Not every taxon has a common name, photo, or cultivation profile. GBIF taxonomic records are not a complete gardening guide. This starter website includes sample growing guides for rose, sunflower, and mango; other records show safe general planting steps and clearly ask visitors to verify species-specific care.

GBIF API documentation: https://www.gbif.org/developer/species

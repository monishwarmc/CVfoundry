# CVcraft v5 verification

## Completed checks

- Ran npm test and npm run build. The static export generated the editor, guide, template pages and 404 page.
- Loaded a fictional profile and a PNG portrait through the editor. Reloaded the saved draft. Checked for unwanted visible file inputs.
- Created 48 PDF and 48 DOCX exports from the 24 resume designs, once with the photo enabled and once without. Checked the name and embedded image presence in each file. Reviewed rendered examples of the six new layouts.
- Downloaded 32 site ZIPs from the editor. Checked ZIP integrity and the embedded profile portrait. Opened all 20 standard exports at a 390-pixel viewport with effects enabled. Checked for browser errors and horizontal overflow.
- Checked section navigation, grouped languages, and text view in all 12 WebGL templates at mobile width. Tested movement and the reading interaction in the three walkable environments. Tested the compact navigation change separately in Meridian, Stardust and Hi-Fi. The gallery bundles the final shared runtime.
- Checked dark mode and its persistence, dark portfolio, pointer effects, reset, deep links and sample gallery counts. With WebGL disabled, checked HTML fallback on Meridian, Stardust and Alpine.
- Built a separate test configuration using a dummy publisher ID, intercepted external scripts and simulated permission locally. Verified the account tag and ads.txt generation, no ad units on the editor, and two positions per public content page after a grant. The release contains no test identifiers.
- Checked final ZIP integrity and file counts.

## Scope

Browser automation used Chromium on Linux, software WebGL and simulated viewports. These tests cover the standard sample and selected settings. They do not certify every content length, colour choice, font, mobile GPU, browser or assistive technology. Check longer documents for page breaks and review chosen colours for contrast. Review on physical phones and Safari before a broad launch. No production deployment, Google site review, real ad impressions or live consent provider were tested.

## Repeatable checks

Run npm ci, npm test and npm run build in the extracted source folder. For an optional full export check on Linux install Python Playwright with its Chromium browser and poppler-utils. Run python3 tests/exports.py after the build. This starts a temporary local server, uses the included sample avatar and writes to a temporary directory. It does not contact an ad network. On CPU-only systems WebGL can be slow.

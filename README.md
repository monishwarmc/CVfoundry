# CVfoundry

A static Next.js profile, resume and portfolio editor. This release uses no database server, paid AI, cloud uploads or account system. The browser stores work in IndexedDB for the current origin. Moving from localhost to another address requires a JSON profile backup and restore. Backups exclude saved resume versions, the job description and layout settings.

## What changed in v5

Explore starts with sample designs. The gallery includes 12 single-column resume styles and 12 additional portrait layouts, 20 two-dimensional websites and 12 interactive WebGL sites. Start from an empty profile or load fictional details. Selecting a website or resume template keeps the current profile. If the profile is empty, the preview uses the example until you add data. Downloads require a name.

Use Paste resume for plain text. File selection is available for optional JPEG and PNG photos and restoring a JSON profile backup. Photos are centre-cropped. Use separate checkboxes to show them in resumes or websites. The resume photo starts disabled. Site exports also have contact visibility controls. The entire ZIP is public once hosted. Review the text of every field before sharing. The ATS checker was removed. Optional job tailoring uses local keyword ranking. The 12 featured templates show a portrait or an initials badge.

The 3D gallery uses Three.js geometry, generated wood, fabric, stone and plaster maps, metallic surfaces and shadows. Drag to orbit, use the zoom buttons or reset and select a chapter to reach a section. Each chapter groups all entries in a section. Scroll inside the text to read longer lists. Scroll over the model or use arrow keys to change sections. Hi-Fi and Alpine add a listening room and a mountain retreat. Prism and Pressroom add two new 2D layouts. Customize motion, typography and section order under Portfolios. Text view or disabled WebGL displays the same information as conventional HTML. Wall-based scenes limit the viewing angle. Keep cover.jpg, scene.js and the Three.js license together with index.html.

## Try it locally

Use Node.js 24 and npm. Extract the source archive and run these commands from the directory containing package.json.

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000 to browse the sample gallery. To edit fictional data select My profile and Load example. Use the three-dot menu to clear local data before entering your details. For a production build run npm run build. Serve out/ with any static web server, for example python3 -m http.server 8080 --directory out. Opening the app's index.html with file URLs will not load the application. Exported portfolio ZIPs are different and can be opened locally after extraction.

## Hosting and advertising

Read [LAUNCH.md](LAUNCH.md) for Cloudflare Pages, Vercel, site verification, ad placements and consent integration. No account-specific advertising or consent credentials are included.

## Explore the new layouts

In Meridian, Breakwater and Moonbase, select Explore on foot. Move with WASD, arrows or the touch pad. Drag to turn. Press E or use the on-screen button to read a nearby section. Use the menu to jump to any entry group. Stardust responds to pointer movement, dragging and section selection. Choose Text view for a linear reading experience. The original eight orbiting sites keep drag rotation and zoom.

Use the moon button for the editor theme. Choose Dark portfolio separately in the website editor. Resume pages retain their printable colours. Native scrolling is still available via touch, wheels and keyboard even when scrollbars are hidden. Motion settings honour the browser's reduced motion preference. Disable the cursor decoration with Native.

## Editing the app

- app/page.tsx contains the editor and local state.
- app/model.ts defines profile fields, sample data, keyword overlap and tailoring.
- app/print.ts builds the new editorial PDFs. app/Creative.tsx renders the 12 featured layouts. app/io.ts handles IndexedDB, pasted text parsing, PDF and DOCX export.
- app/site.ts produces escaped standalone websites and ZIP files.
- templates/scene.js and templates/walk.js build the 12 Three.js scenes. app/art.ts and app/effects.ts control the 2D styles, cursors and particles.
- prepare.cjs copies local dependencies and bundles the 3D runtime before development and builds. A build with ads disabled makes no requests to an ad network at runtime.
- app/style.css controls responsive layouts and resume preview styling.
- app/guides/Ad.tsx contains the consent gate and responsive ad units.
- app/templates and app/guides are the public pages.

## Limitations

- Use a current browser. File extraction has been removed. Pasted resume parsing is heuristic and may combine entries or misplace fields. Review every section, especially dates, links and project descriptions.
- Tailoring prioritises existing facts. It does not generate new experience or submit applications.
- PDF and DOCX are generated separately from the continuous preview. Fonts, spacing and pagination differ. PDF uses bundled Roboto. Check glyphs and line breaks for non-Latin text.
- Portfolios are self-contained templates. The 3D scenes have full-window exhibits and interactive camera controls, with a text view available. Three scenes support first-person walking inside a bounded exhibit area. Assets are stylized procedural models with no talking avatar. Hosting the downloaded portfolio is a separate action.
- Clearing browser data can erase work. JSON backups, documents and ZIPs contain personal details. The user controls downloaded copies and hosting. Check visible details before sharing. No cloud sync, subscriptions, AI calls or automatic job applications are included.

## Sample assets

The illustrated sample avatar in public/demo.png uses Pablo Stanley’s Open Peeps (CC0 1.0, https://www.openpeeps.com/) via DiceBear. Only the static example image ships. Uploaded photos remain on the device until the user saves or shares an export. The examples do not represent an actual candidate.

The featured PDF and Word designs have separate layout engines. Columns, fonts, breaks and spacing can differ. Check the final file, especially with long links or lengthy career histories. Word uses editable tables for split layouts. The website has a text view on devices without WebGL 2.

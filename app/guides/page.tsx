import {Links,Trust} from "../links";import {meta} from "../seo";
import Ad from "./Ad";
export const metadata=meta("/guides/","Resume writing and portfolio publishing","Plan a master profile, check reading order, export a resume and publish a static portfolio.");

export default function Guide() {
  return (
    <main className="guide">
      <Links/>
      <h1 style={{ marginTop: 30 }}>
        From a job listing to a finished application
      </h1>
      <p>
        CVfoundry turns a single profile into a resume and a static website. Use
        this checklist to decide what belongs in each one.
      </p>
      <h2>Build a master profile</h2>
      <p>
        Start with work, education and projects. For each project, record what
        problem you solved, what you owned and how you checked the result. Keep
        one achievement per line in Experience. Put skills in comma-separated
        groups so the editor can move relevant skills to the front.
      </p>
      <p>
        If you paste an existing resume, check the raw text first. PDF columns
        can mix lines together. Look for dates next to the wrong employer,
        repeated page headers and phone numbers split across lines. Use simple
        headings such as Experience, Projects and Education, then check every
        entry in My profile.
      </p>
      <h2>Choose evidence for the role</h2>
      <p>
        Consider an engineer moving into software. A listing asks for Python,
        REST APIs and SQL. If the engineer built a reporting tool, “Worked on
        automation” hides the most useful detail. A more informative description
        might be “Built a Python service that reads maintenance records from
        PostgreSQL and exposes a daily summary through a REST API.” Use this
        structure only when the facts are yours.
      </p>
      <p>
        Paste the listing into Job tailoring in the resume editor to reorder
        relevant skills and achievements. Verify each claim before sending the
        document.
      </p>
      <Ad slot={process.env.NEXT_PUBLIC_ADSENSE_FEED_SLOT} />
      <h2>Check a resume before applying</h2>
      <ol>
        <li>
          Choose a single-column layout and put the most informative section
          first. For a student that may be education or projects.
        </li>
        <li>
          Review your contact details. Check that links open outside your own
          signed-in accounts.
        </li>
        <li>
          Open the exported file. Check the last line of each page and make sure
          headings stay with their entries. Adjust spacing by shortening text or
          changing font size.
        </li>
        <li>
          Copy all text from the PDF into a plain text editor. Verify that
          names, dates and skills are legible and in order. Follow the
          employer’s requested file format.
        </li>
      </ol>
      <h2>Choose a portfolio style</h2>
      <p>
        Try Minimal for text-heavy projects, Developer for a compact technical
        profile, Gallery for visual contrast or Corporate for a career timeline.
        The 12 interactive portfolios fill the window. In Meridian, Breakwater
        and Moonbase, select Explore on foot and use WASD or the direction pad
        to walk. Drag to look around and press E or the Read button to open a
        sign. In Stardust, drag the stars and use the arrows to switch sections.
        In the eight rotating exhibits use the arrows or scroll over the model.
        Every 3D site includes a section menu. Text view opens a readable
        version of the same profile.
      </p>
      <p>
        Use two or three strong projects with a short explanation and a working
        link. Keep confidential dashboards, internal reports and private client
        names out of the public site. Check the phone number toggle and remove
        any personal address before exporting.
      </p>
      <Ad slot={process.env.NEXT_PUBLIC_ADSENSE_BANNER_SLOT} />
      <h2>Publish a portfolio ZIP</h2>
      <p>
        Extract the ZIP and open index.html. Test on a phone and a laptop. Keep
        scene.js and the license beside index.html for a 3D template. Upload the
        extracted directory to a static host, with index.html at its root. Visit
        the public address in a private window before sharing. To update the
        site, export again and replace the files on your host.
      </p>
      <h2 id="privacy">Privacy and local storage</h2>
      <p>
        Profile editing, parsing, matching and file generation run in your
        browser. The editor stores a draft, job description and saved versions
        in IndexedDB on this device. Your display theme is stored separately in
        local storage. Use Profile options to download a profile backup or clear
        your local data. Backups contain personal information. Clearing browser
        storage may erase drafts. Downloaded files and previously published
        sites must be removed separately.
      </p>
      <p>
        The hosting provider receives normal web requests such as IP address and
        browser information. This build has no analytics. If enabled on this
        guide or the templates page, Google advertising may use cookies and
        device information subject to your privacy choices. Read{" "}
        <a href="https://policies.google.com/technologies/partner-sites">
          how Google handles partner site data
        </a>
        . No advertising script is loaded by the editor.
      </p>
      <h2>Help</h2>
      <p>
        For best results use a current browser with local storage enabled. If
        pasted text parses incorrectly, edit each field manually. If a 3D scene
        is unavailable, choose a 2D template. Keep your profile backup before
        changing browsers.
      </p>
      {process.env.NEXT_PUBLIC_SUPPORT_EMAIL && (
        <a href={"mailto:" + process.env.NEXT_PUBLIC_SUPPORT_EMAIL}>
          Contact support
        </a>
      )}
    <Trust/></main>
  );
}

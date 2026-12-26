import { Book } from "../links";
import { meta } from "../seo";
const pages = {
  about: [
    "About CVfoundry",
    "CVfoundry is a browser-based studio for people building resumes and portfolios from one profile. The project is maintained under monishwarmc on GitHub.",
    "How to use the examples",
    "The career guides use fictional situations to show how to check a claim, explain individual contributions and test an export. Replace every example with your own evidence. Advice here cannot predict hiring decisions.",
    "Corrections",
    "Report an inaccurate step with the page address and a reproducible example. Include the browser and file type for export issues.",
  ],
  privacy: [
    "Privacy and local data",
    "Your profile, job text and versions are stored in IndexedDB in this browser. The theme uses local storage. The career worksheets process text in memory and never submit it to us.",
    "Control your copies",
    "Use Profile options to download a backup before clearing data. Clear site data in your browser to remove drafts and preferences. Other people using the same browser profile may see drafts. Downloads, browser backups and published websites are separate copies. A new domain cannot read your old drafts.",
    "Web requests and advertising",
    "The host receives ordinary requests including IP address and browser details. Optional advertising on the template gallery and builder guide can involve a consent provider and Google cookies or device identifiers. Ad slots wait for a consent signal. The editor and worksheets do not load the ad library. External links open sites with their own policies.",
  ],
  terms: [
    "Terms of use",
    "You may use the studio to prepare your own applications and portfolio. Review exported content before sharing it and follow employer instructions.",
    "Your material",
    "Only add work, photos and references you have permission to share. Credit collaborators and remove sensitive information. Keep applicable third-party notices in exported sites.",
    "Limits of the tools",
    "Template and phrase checks cannot predict screening decisions or guarantee a job. Keep your own backup because local browser storage can be cleared. Check that published links and files still work after updates.",
  ],
  contact: [
    "Contact and corrections",
    "For an export problem, give the template name, file format, browser version and the step that failed. Use the sample profile to reproduce the problem.",
    "Protect your information",
    "Keep resumes, job descriptions, private links and JSON backups out of public reports. For an accessibility issue, include the control name and the keys you used.",
    "Editorial feedback",
    "For a correction, include the guide URL, the passage and your proposed change. GitHub reports are public and may require an account.",
  ],
};
type Props = { params: Promise<{ info: keyof typeof pages }> };
export const generateStaticParams = () =>
  Object.keys(pages).map((info) => ({ info }));
export async function generateMetadata({ params }: Props) {
  const { info } = await params;
  return meta("/" + info + "/", pages[info][0], pages[info][1]);
}
export default async function Info({ params }: Props) {
  const { info } = await params,
    [title, intro, a, b, c, d] = pages[info],
    email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  return (
    <Book>
      <small>CVfoundry　 /　 STUDIO INFORMATION</small>
      <h1>{title}</h1>
      <p>{intro}</p>
      <h2>{a}</h2>
      <p>{b}</p>
      <h2>{c}</h2>
      <p>{d}</p>
      {info === "privacy" && (
        <p>
          <a href="https://policies.google.com/technologies/partner-sites">
            Google’s partner site data policy
          </a>
        </p>
      )}
      {info === "contact" ? (
        <>
          <a
            className="use"
            href="https://github.com/monishwarmc/CVfoundry/issues"
          >
            GitHub issues ↗
          </a>
          {email && (
            <p>
              <a href={"mailto:" + email}>Email support</a>
            </p>
          )}
        </>
      ) : (
        <a href="/contact/">Contact the project →</a>
      )}
    </Book>
  );
}

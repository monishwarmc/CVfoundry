import { Book } from "../links";
import { meta } from "../seo";
import Worksheet from "./Worksheet";
export const metadata = meta(
  "/tools/",
  "Free career tools",
  "Compare job phrases, draft an achievement and rehearse an interview answer privately in your browser.",
);
export default function Tools() {
  return (
    <Book>
      <small>WORKSHEETS　 /　 LOCAL ONLY</small>
      <h1>Practice before you apply.</h1>
      <p>
        These drafts stay in this tab. Copy anything you want to keep before
        leaving. No account or API key needed.
      </p>
      <div className="paths">
        <a href="#bullet">Bullet writer</a>
        <a href="#match">Phrase check</a>
        <a href="#story">Interview rehearsal</a>
      </div>
      <Worksheet
        id="bullet"
        title="Write a resume bullet"
        hint="Start with a past-tense action. Add the method and a real outcome. Skip the outcome if you cannot verify it."
        labels={["What did you do?", "How did you do it?", "What changed?"]}
        examples={[
          "Reconciled shift logs",
          "matching equipment IDs across handovers",
          "the team could flag missing restart times",
        ]}
      />
      <Worksheet
        id="match"
        title="Check job phrases"
        hint="Pick important phrases from the listing, one per line. This checks literal wording, ignoring case and extra spaces. Synonyms can be missed. Review each gap against your experience before editing."
        labels={["Job requirements", "Resume text"]}
        examples={[
          "SQL\nExcel\nincident reporting",
          "Used SQL to prepare incident reporting tables.",
        ]}
      />
      <Worksheet
        id="story"
        title="Rehearse an interview story"
        hint="Break one example into situation, task, action and result. Read the draft aloud. Timing assumes 130 words per minute."
        labels={["Situation", "Task", "Action", "Result"]}
        examples={[
          "The rota had a gap.",
          "I needed cover before dispatch.",
          "I checked availability and confirmed a swap.",
          "The dispatch desk opened on time.",
        ]}
      />
    </Book>
  );
}

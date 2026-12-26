"use client";
import { useState } from "react";
export default function Worksheet({
  id,
  title,
  hint,
  labels,
  examples,
}: {
  id: string;
  title: string;
  hint: string;
  labels: string[];
  examples: string[];
}) {
  const [values, set] = useState(labels.map(() => "")),
    [status, say] = useState("");
  const clean = values.map((v) => v.trim()),
    [a, b, c] = clean;
  let output = "";
  if (id === "bullet" && a)
    output =
      [
        a.replace(/[.,]+$/, ""),
        b && "by " + b.replace(/[.,]+$/, ""),
        c && "so " + c.replace(/[.]+$/, ""),
      ]
        .filter(Boolean)
        .join(" ") + ".";
  if (id === "story") output = clean.filter(Boolean).join(" ");
  if (id === "match" && a && b) {
    const norm = (v: string) => v.toLowerCase().replace(/\s+/g, " ").trim();
    const terms = Array.from(new Set(a.split("\n").map(norm).filter(Boolean)));
    const text =
      " " +
      norm(b)
        .replace(/[.,](?= |$)/g, " ")
        .replace(/[,():;!?]/g, " ") +
      " ";
    const found = terms.filter((t) => text.includes(" " + t + " "));
    output =
      "Found — " +
      (found.join(", ") || "none") +
      "\nReview — " +
      (terms.filter((t) => !found.includes(t)).join(", ") || "none");
  }
  return (
    <section className="sheet" id={id}>
      <h2>{title}</h2>
      <p>{hint}</p>
      {labels.map((label, i) => (
        <label key={label}>
          {label}
          <textarea
            rows={id === "match" ? 5 : 2}
            maxLength={id === "match" ? (i ? 25000 : 1200) : 1500}
            placeholder={examples[i]}
            value={values[i]}
            onChange={(e) => {
              set(values.map((v, j) => (i === j ? e.target.value : v)));
              say("");
            }}
          />
        </label>
      ))}
      <blockquote>{output || "Your result will appear here."}</blockquote>
      {output && id === "story" && (
        <p>
          About {Math.ceil((output.split(/\s+/).length * 60) / 130)} seconds.{" "}
          {labels.filter((_, i) => !clean[i]).map((l) => l + " missing. ")}
        </p>
      )}
      <div className="paths">
        <button
          disabled={!output}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(output);
              say("Copied");
            } catch {
              say("Select the result above and copy manually.");
            }
          }}
        >
          Copy result
        </button>
        <button
          onClick={() => {
            set(labels.map(() => ""));
            say("Cleared");
          }}
        >
          Clear
        </button>
        <span role="status">{status}</span>
      </div>
    </section>
  );
}

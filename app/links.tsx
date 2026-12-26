export function Links() {
  return (
    <div role="navigation" aria-label="Career resources" className="paths">
      <a href="/">CVfoundry</a>
      <a href="/templates/">Templates</a>
      <a href="/career/">Career guides</a>
      <a href="/tools/">Free tools</a>
      <a href="/guides/">Builder help</a>
    </div>
  );
}
export function Trust() {
  return (
    <div className="paths">
      <a href="/about/">About</a>
      <a href="/privacy/">Privacy</a>
      <a href="/terms/">Terms</a>
      <a href="/contact/">Contact</a>
    </div>
  );
}
export function Book({ children }: { children: React.ReactNode }) {
  return (
    <div className="guide">
      <a className="skip" href="#read">
        Skip to content
      </a>
      <Links />
      <main className="book" id="read">
        {children}
      </main>
      <Trust />
    </div>
  );
}

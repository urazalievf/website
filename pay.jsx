/* global React, SiteNav, SiteFooter, PageHead, Arrow, mountApp */

/* One place for every way money moves my way: settling a bill, and
   backing the open-source apps. Each option says what it's for. */
const WAYS = [
  {
    id: "settle",
    icon: "images/tools/stripe.svg",
    name: "Settle up",
    via: "Stripe",
    what: "For invoices, shared dinners, concert tickets: the money you said you'd send. Pay by card on Stripe's checkout.",
    points: ["One-time payment by card", "Your card details stay with Stripe", "Good for invoices and shared bills"],
    cta: "Pay with Stripe",
    href: "https://buy.stripe.com/5kA2bmbWr4Bm8483cc",
    tone: "stripe",
  },
  {
    id: "sponsors",
    icon: "images/tools/githubsponsors.svg",
    name: "GitHub Sponsors",
    via: "GitHub",
    what: "Backs ScrobbleKit and CardputerOS, which are free and open source, and keeps them maintained.",
    points: ["For ScrobbleKit and CardputerOS", "Public or private, your choice", "Through your GitHub account"],
    cta: "Sponsor on GitHub",
    href: "https://github.com/sponsors/urazalievf",
    tone: "sponsors",
  },
  {
    id: "patreon",
    icon: "images/tools/patreon.svg",
    name: "Patreon",
    via: "Patreon",
    what: "Members get the ScrobbleKit iPhone app while it's still in TestFlight, before it reaches the App Store.",
    points: ["Early iPhone builds through TestFlight", "Supports ScrobbleKit's development", "Cancel any time on Patreon"],
    cta: "Join on Patreon",
    href: "https://www.patreon.com/furazaliev",
    tone: "patreon",
  },
];

function PayApp() {
  return (
    <>
      <SiteNav active="" />

      <main className="container">
        <div className="pay-head">
          <div className="meteors" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => <span key={i} style={{ "--i": i }} />)}
          </div>
          <PageHead
            title="Payments"
            lead="Everything that involves paying me, in one place: settle a bill, or back the open-source apps. Every option runs on its own service, so your card details never reach me."
          />
        </div>

        <section>
          <div className="ways reveal-stagger">
            {WAYS.map(w => (
              <article key={w.id} id={w.id} className={"way surface spot reveal way--" + w.tone}>
                <div className="way-head">
                  <span className="way-icon"><img src={w.icon} alt="" width="28" height="28" /></span>
                  <div>
                    <h2>{w.name}</h2>
                    <p className="meta">via {w.via}</p>
                  </div>
                </div>
                <p className="way-what">{w.what}</p>
                <ul className="way-points">
                  {w.points.map(p => <li key={p}>{p}</li>)}
                </ul>
                <a className="btn btn-primary way-cta" href={w.href} target="_blank" rel="noreferrer">
                  {w.cta} <Arrow dir="out" size={14} />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="fineprint">
            <p><strong>Paying for work?</strong> If you have an invoice from me, use Settle up and put the invoice number in the note. <a href="mailto:contacts@feruzurazaliev.com">Email me</a> if you need a different way to pay.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<PayApp />);

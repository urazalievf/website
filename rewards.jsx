/* global React, SiteNav, SiteFooter, PageHead, Arrow, mountApp */

const LISTS = [
  {
    href: "rewards-cards.html",
    count: 15,
    title: "Credit cards",
    desc: "Fifteen cards I'd recommend to a friend, from Amex, Chase, Capital One, Bilt, Apple and Rakuten, each with its welcome offer and the perks worth knowing.",
    cta: "See the cards",
  },
  {
    href: "rewards-banking.html",
    count: 4,
    title: "Bank accounts",
    desc: "Schwab checking and brokerage, Capital One 360 checking ($300) and savings (up to $1,500), and Robinhood gift stock. No fees, real sign-up bonuses.",
    cta: "See the accounts",
  },
  {
    href: "rewards-coupons.html",
    count: 13,
    title: "Coupon codes",
    desc: "Codes for things I use: Rakuten, Capital One Shopping, Amazon Prime, Kindle Unlimited, Audible, Uber Eats, DoorDash, Copilot, Claude, DeleteMe, Airbnb, Uber and Lyft.",
    cta: "See the codes",
  },
];

function RewardsApp() {
  return (
    <>
      <SiteNav active="rewards" />

      <main className="container">
        <PageHead
          title="Referrals"
          lead="A short list of things worth signing up for, all accounts I actually have. Sign up through a link and we both get a small bonus. If something stops being worth it, it comes off the list."
        />

        <section>
          <div className="routes">
            {LISTS.map(l => (
              <a key={l.href} className="route" href={l.href}>
                <span className="route-count num">{l.count}</span>
                <h2>{l.title}</h2>
                <p>{l.desc}</p>
                <span className="route-foot">{l.cta} <Arrow /></span>
              </a>
            ))}
          </div>
        </section>

        <section>
          <div className="fineprint">
            <p><strong>How this works.</strong> Most links on these pages are referrals. When you sign up through one, I usually get a small kickback (a statement credit, a few free months, sometimes nothing) and you get a bonus too. I'd link these without the bonus; they're things I use.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<RewardsApp />);

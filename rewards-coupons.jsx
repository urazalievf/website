/* global React, SiteNav, SiteFooter, PageHead, OfferRow, LogoWall, mountApp */

const COUPONS = [
  /* SHOPPING ─────────────────────────────────────────────────────── */
  {
    group: "Shopping",
    brand: "Rakuten",
    name: "Cash back at thousands of stores",
    desc: "Get cash back at thousands of online stores. Auto-applies coupon codes at checkout.",
    benefits: ["Stacks with credit-card rewards", "Quarterly check or PayPal payout"],
    code: "FERUZU4",
    href: "http://www.rakuten.com/r/FERUZU4?eeid=28187",
    image: "images/logos/rakuten.png",
  },
  {
    group: "Shopping",
    brand: "Capital One Shopping",
    name: "Auto-apply codes at checkout",
    desc: "Browser extension that instantly applies any available coupon code at checkout — no Capital One account required.",
    benefits: ["Free, no card needed", "Price-comparison tool included"],
    // Public page: the referral code SXYJWF8 expired in Dec 2026. Put a new
    // code and referral link here when there is one.
    code: "",
    href: "https://capitaloneshopping.com/",
    image: "images/logos/capitalone-shopping.png",
  },

  /* AMAZON ───────────────────────────────────────────────────────── */
  {
    group: "Amazon",
    brand: "Amazon Prime",
    name: "Free 30-day trial",
    desc: "Fast free shipping, exclusive movies and TV, unlimited photo storage, and Prime Day access.",
    benefits: ["Same-day shipping in many cities", "Includes Prime Video"],
    code: "",
    href: "https://amzn.to/3WzOTkJ",
    image: "images/logos/prime.png",
  },
  {
    group: "Amazon",
    brand: "Kindle+",
    name: "Unlimited reading and listening",
    desc: "Kindle Unlimited is now Kindle+: one subscription for millions of ebooks, magazines and comics, with listening built in.",
    benefits: ["Read on any device", "Switch between reading and listening"],
    code: "",
    href: "https://amzn.to/46gU2kY",
    image: "images/logos/kindle.png",
  },
  {
    group: "Amazon",
    brand: "Audible",
    name: "Free 30-day trial",
    desc: "The world's largest selection of digital audiobooks and spoken-word content.",
    benefits: ["One audiobook a month, plus unlimited podcasts", "$8.99 a month after the trial; cancel anytime"],
    code: "",
    href: "https://amzn.to/4cdt6UV",
    image: "images/logos/audible.png",
  },

  /* FOOD ─────────────────────────────────────────────────────────── */
  {
    group: "Food",
    brand: "Uber Eats",
    name: "First-order discount",
    desc: "Get the food you want, from the restaurants you love, delivered at Uber speed.",
    benefits: ["Promo applied automatically with code", "Stacks with Uber One members' free delivery"],
    code: "eats-2smg655zu7",
    href: "https://ubereats.com/feed?promoCode=eats-2smg655zu7",
    image: "images/logos/ubereats.png",
  },
  {
    group: "Food",
    brand: "DoorDash",
    name: "Discount on first order",
    desc: "Order with a tap of a button and track your fresh meal racing straight to you.",
    benefits: ["DashPass-eligible restaurants included", "Schedule orders for later"],
    code: "",
    href: "https://drd.sh/J92zuoOLeqP9RQ6Y",
    image: "images/logos/doordash.png",
  },

  /* FINANCE ──────────────────────────────────────────────────────── */
  {
    group: "Finance",
    brand: "Copilot",
    name: "Money tracker, free trial",
    desc: "The best money tracker app I've used. Categorizes every transaction and shows clean monthly summaries.",
    benefits: ["Apple Card import (rare)", "Investment + crypto net-worth tracking"],
    code: "",
    href: "https://copilot.money/link/UAEZkLKnouLoQDWZA",
    image: "images/logos/copilot.png",
  },

  /* SOFTWARE ─────────────────────────────────────────────────────── */
  {
    group: "Software",
    brand: "Claude",
    name: "A free week of Claude Pro",
    desc: "Anthropic's AI assistant for writing, coding and research. The guest pass gives you seven days of Pro, with Claude Code included.",
    benefits: ["Seven days of Claude Pro, free", "For people who haven't paid for Claude before"],
    code: "",
    href: "https://claude.ai/referral/LjsKdSqp4g?s=claude_ai",
    image: "images/logos/claude.png",
  },
  {
    group: "Software",
    brand: "DeleteMe",
    name: "Get your info off data brokers",
    desc: "Removes your name, address, phone number and relatives from people-search and data-broker sites, then keeps checking and removes them again when they reappear.",
    benefits: ["Requests removals for you", "Repeat scans with reports on what was found"],
    code: "",
    href: "https://app.joindeleteme.com/checkout?referral_code=RFR-e5663200-BOBA2Z",
    image: "images/logos/deleteme.svg",
  },

  /* TRAVEL ───────────────────────────────────────────────────────── */
  {
    group: "Travel",
    brand: "Airbnb",
    name: "Start hosting with a referral",
    desc: "Airbnb's referral program is now for new hosts, not guest travel credit. The link opens host sign-up for a home, an experience or a service.",
    benefits: ["See what your place could earn", "List a home, an experience or a service"],
    code: "feruzu",
    href: "https://www.airbnb.com/r/feruzu?s=6&t=061n1v",
    image: "images/logos/airbnb.png",
  },
  {
    group: "Travel",
    brand: "Uber",
    name: "Free rides credit",
    desc: "The easiest way to get around at the tap of a button — credit applied to your first rides.",
    benefits: ["Credit auto-applies on signup", "Works in 70+ countries"],
    code: "j2x7hjf41gun",
    href: "https://referrals.uber.com/refer?id=j2x7hjf41gun",
    image: "images/logos/uber.png",
  },
  {
    group: "Travel",
    brand: "Lyft",
    name: "50% off your first ride",
    desc: "Lyft is your friend with a car, whenever you need one — 50% off your first ride, up to $10.",
    benefits: ["Pink (priority pickup) available in major cities", "Schedule airport rides in advance"],
    code: "FERUZ99716",
    href: "https://www.lyft.com/i/FERUZ99716?utm_medium=p2pi_iacc",
    image: "images/logos/lyft.png",
  },
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function RewardsCouponsApp() {
  const groups = React.useMemo(() => {
    const map = new Map();
    COUPONS.forEach(c => {
      if (!map.has(c.group)) map.set(c.group, []);
      map.get(c.group).push(c);
    });
    return Array.from(map.entries());
  }, []);

  return (
    <>
      <SiteNav active="rewards" />

      <main className="container">
        <PageHead
          crumb={{ href: "rewards.html", label: "Referrals" }}
          title="Coupon codes"
          art={<LogoWall className="head-logos" logos={COUPONS.map(c => c.image)} />}
          lead="Codes and referral links for services I use. Copy a code with one click, or open the row to sign up with the discount already in the link."
        >
          <div className="note-line">
            <span><span className="live-dot" aria-hidden="true" /> {COUPONS.length} codes and links</span>
            <span>{groups.length} categories</span>
          </div>
        </PageHead>

        <section>
          <nav className="list-bar" aria-label="Jump to a category">
            <div className="filters">
              {groups.map(([group, items]) => (
                <a key={group} className="chip" href={"#" + slug(group)}>
                  {group} <span className="chip-n num">{items.length}</span>
                </a>
              ))}
            </div>
          </nav>
          {groups.map(([group, items]) => (
            <div key={group} className="group">
              <div className="sec-head">
                <h2 id={slug(group)}>{group}</h2>
                <span className="sec-aside num">{items.length} {items.length === 1 ? "offer" : "offers"}</span>
              </div>
              <div className="offers offers--grid">
                {items.map((c) => (
                  <OfferRow
                    key={c.brand}
                    media="logo"
                    layout="tile"
                    image={c.image}
                    brand={c.brand}
                    name={c.name}
                    desc={c.desc}
                    perks={c.benefits}
                    href={c.href}
                    cta="Open"
                    code={c.code}
                    stubNote="No code needed"
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section>
          <div className="fineprint">
            <p><strong>How these work.</strong> Most are referral links: we both get a small benefit when you sign up. A couple are flat discount codes the company gave me to share. If one stops working, <a href="mailto:contacts@feruzurazaliev.com">email me</a> and I'll fix it.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<RewardsCouponsApp />);

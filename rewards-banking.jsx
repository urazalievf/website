/* global React, SiteNav, SiteFooter, PageHead, OfferRow, LogoWall, mountApp */
const BANKS = [
  {
    brand: "Charles Schwab",
    name: "Investor Checking + Brokerage",
    desc: "Linked checking + brokerage account I use as my main USD setup. Conveniently fund investments and manage day-to-day cash from one login.",
    benefits: [
      "Unlimited ATM fee rebates worldwide",
      "$0 monthly service fees, $0 account minimum",
      "No foreign transaction fees",
      "Free online bill pay + mobile check deposit",
    ],
    bonusLabel: "Monthly fees",
    bonus: "$0",
    small: "No minimums",
    href: "https://www.schwab.com/client-referral?refrid=REFERAPCN8RGZ",
    cta: "Get one",
    image: "images/logos/schwab.png",
    mark: "S",
    color: "m-mid",
  },
  {
    brand: "Capital One",
    name: "360 Checking",
    desc: "No-fee everyday checking with early direct deposit and a huge fee-free ATM network. The referral bonus is the easy kind — two paychecks and you're done.",
    benefits: [
      "$300 bonus after 2 direct deposits of $500+ within 75 days",
      "No monthly fees, no minimums, no overdraft fees",
      "70,000+ fee-free Capital One, MoneyPass & Allpoint ATMs",
      "Paid up to 2 days early with direct deposit",
    ],
    bonus: "$300",
    small: "2 direct deposits",
    href: "https://i.capitalone.com/JTFXUL5rz",
    cta: "Get $300",
    image: "images/Capital-One.svg",
    mark: "C",
    color: "m-rose",
  },
  {
    brand: "Capital One",
    name: "360 Performance Savings",
    desc: "High-yield savings with a tiered referral bonus — park $5k for 90 days for $75, or scale up to $1,500 at $100k. Pairs with the 360 Checking above.",
    benefits: [
      "$75 / $300 / $750 / $1,500 for $5k / $20k / $50k / $100k deposited",
      "Deposit within 15 days, hold 90 days — that's it",
      "No monthly fees, no minimum balance",
      "Competitive APY on every dollar, no tiers",
    ],
    bonus: "$75–$1,500",
    small: "by deposit size",
    href: "https://i.capitalone.com/JiRSYrs3T",
    cta: "Get the bonus",
    image: "images/Capital-One.svg",
    mark: "C",
    color: "m-sand",
  },
  {
    brand: "Robinhood",
    name: "Brokerage",
    desc: "Commission-free stocks, ETFs, options and crypto in one app. Sign up through the link, fund the account, and Robinhood drops a gift stock in for both of us.",
    benefits: [
      "$5–$200 in fractional gift stock after signup + deposit",
      "Commission-free trades, no account minimum",
      "IRA with a 1% match on contributions",
      "4%+ APY on uninvested cash with Gold",
    ],
    bonus: "$5–$200",
    small: "gift stock",
    href: "https://join.robinhood.com/feruzu",
    cta: "Get gift stock",
    image: "images/logos/robinhood.png",
    mark: "R",
    color: "m-emerald",
  },
];

function RewardsBankingApp() {
  return (
    <>
      <SiteNav active="rewards" />

      <main className="container">
        <PageHead
          crumb={{ href: "rewards.html", label: "Referrals" }}
          title="Bank accounts"
          art={<LogoWall className="logo-wall--lg head-logos" logos={[
            "images/logos/schwab.png", "images/Capital-One.svg", "images/logos/robinhood.png",
          ]} />}
          lead="The accounts I actually use. Schwab for checking and brokerage, Capital One 360 for no-fee checking and high-yield savings, Robinhood for the play money. Open one through a link and we both get a referral credit."
        >
          <div className="note-line">
            <span><span className="live-dot" aria-hidden="true" /> {BANKS.length} accounts</span>
            <span>No monthly fees</span>
            <span>Bonus terms as of September 2026</span>
          </div>
        </PageHead>

        <section>
          <div className="offers">
            {BANKS.map((b) => (
              <OfferRow
                key={b.brand + b.name}
                media="logo"
                image={b.image}
                mark={b.mark}
                brand={b.brand}
                name={b.name}
                desc={b.desc}
                perks={b.benefits}
                figureLabel={b.bonusLabel || "Sign-up bonus"}
                figure={b.bonus}
                figureNote={b.small.charAt(0).toUpperCase() + b.small.slice(1)}
                href={b.href}
                cta={b.cta}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="fineprint">
            <p><strong>What you'll need.</strong> Your Social Security or Taxpayer Identification Number, your employer's name and address if you have one, and an email and mobile number. Each account takes about ten minutes to open online.</p>
            <p><strong>About the bonuses.</strong> Terms are as of September 2026. The bank's page is the source of truth when you apply.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<RewardsBankingApp />);

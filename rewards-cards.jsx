/* global React, SiteNav, SiteFooter, PageHead, OfferRow, CardFan, mountApp */

/* CARDS — referrals + the perks I'd actually call out for each one.
   Each entry: image (optional, falls back to letter mark), brand, name,
   af (annual fee), welcome (current sign-up offer), benefits[], href.
   Welcome offers rotate frequently — verify against the issuer's page
   before treating any number here as ground truth. */
const CARDS = [
  {
    brand: "American Express",
    name: "Platinum Card",
    image: "images/cards/amex-platinum.webp",
    af: "$895",
    welcome: "Up to 175k pts",
    desc: "The flagship Amex — built for people who actually use the lounge access and the credit stack. The refresh pushed the fee to $895 and rebuilt the credits around hotels, Resy, and lululemon. Offers are personalized: you see yours after applying, as high as 175k MR points for $12k of spend.",
    benefits: [
      "Centurion Lounge + Priority Pass + Delta Sky Club access",
      "5x on flights booked direct or via Amex Travel",
      "$600 hotel + $400 Resy + $300 lululemon + $200 airline credits",
      "Marriott Gold + Hilton Gold status included",
    ],
    href: "https://americanexpress.com/en-us/referral/all-cards?ref=FERUZUhV8d&xl=cp10a1",
  },
  {
    brand: "American Express",
    name: "Gold Card",
    image: "images/cards/amex-gold.webp",
    af: "$325",
    welcome: "Up to 100k pts",
    desc: "Restaurants, takeout, groceries — the everyday-spend card. The dining and Uber credits offset most of the AF if you'd buy that stuff anyway.",
    benefits: [
      "4x at restaurants worldwide (incl. takeout & delivery)",
      "4x at U.S. supermarkets, up to $25k/yr",
      "3x on flights booked direct or via Amex Travel",
      "$120 dining credit + $120 Uber Cash credit per year",
    ],
    href: "https://americanexpress.com/en-us/referral/gold-card?ref=FERUZUp3GY&xl=cp10a1",
  },
  {
    brand: "American Express",
    name: "Hilton Honors Aspire",
    image: "images/cards/hilton-aspire.webp",
    af: "$550",
    welcome: "200k Hilton pts",
    desc: "If you stay at Hiltons more than two or three times a year, the math is unbeatable. Diamond status is a real upgrade and the Free Night Reward alone covers the AF at most properties.",
    benefits: [
      "Automatic Hilton Diamond status",
      "Annual Free Night Reward (+ one each at $30k and $60k spend)",
      "$400 Hilton Resort + $200 flight + $219 CLEAR+ credits",
      "14x at Hilton, 7x flights/car/dining",
    ],
    // The Aspire-only link expired in Dec 2026. This all-cards link (the
    // Platinum's code) lists Aspire with the same 200k referral offer.
    href: "https://americanexpress.com/en-us/referral/all-cards?ref=FERUZUhV8d&xl=cp10a1",
  },
  {
    brand: "American Express",
    name: "Blue Business Plus",
    image: "images/cards/amex-blue-business-plus.webp",
    af: "$0",
    welcome: "Up to 50k pts",
    desc: "The quietly excellent no-fee Amex for any 1099 work. 2x MR with no category caps is rare — and points transfer to all the same partners as the Platinum.",
    benefits: [
      "2x Membership Rewards on the first $50k/yr (then 1x)",
      "0% intro APR for 12 months on purchases",
      "Points fully transferable to Amex airline & hotel partners",
      "Employee cards at no extra cost",
    ],
    // The BBP-only link expired in Dec 2026. This opens the Business tab of
    // the all-cards referral (the Platinum's code), which lists BBP.
    href: "https://www.americanexpress.com/en-us/credit-cards/referral/prospect/all-cards/business?ref=FERUZUhV8d&xl=cp10a1",
  },
  {
    brand: "American Express",
    name: "Blue Cash Everyday",
    image: "images/cards/amex-blue-cash-everyday.webp",
    af: "$0",
    welcome: "$200 cash back",
    desc: "No-fee cash-back card for the categories you'd otherwise leave on a debit card. Pairs cleanly with the Gold for off-category spend.",
    benefits: [
      "3% cash back at U.S. supermarkets (up to $6k/yr)",
      "3% cash back on U.S. online retail",
      "3% cash back at U.S. gas stations",
      "0% intro APR for 15 months on purchases",
    ],
    // The BCE-only link expired in Dec 2026. This all-cards link (the
    // Platinum's code) lists BCE with the same $200 referral offer.
    href: "https://americanexpress.com/en-us/referral/all-cards?ref=FERUZUhV8d&xl=cp10a1",
  },
  {
    brand: "Chase",
    name: "Sapphire Reserve",
    image: "images/cards/chase-sapphire-reserve.webp",
    af: "$795",
    welcome: "100k pts",
    desc: "Premium travel card, freshly refreshed in 2025. The Points Boost redemptions and Priority Pass / Sapphire Lounge access are the real value; the credit stack covers most of the AF for anyone who actually travels — though most of it is now earmarked spending rather than the old blanket travel credit.",
    benefits: [
      "8x on Chase Travel; 4x flights/hotels direct; 3x dining",
      "$300 travel + $500 The Edit + $300 dining + $300 StubHub credits",
      "Priority Pass + Sapphire Lounge access",
      "Points Boost — up to 2x value on select redemptions",
    ],
    href: "https://www.referyourchasecard.com/19y/3ZJAAHD6W1",
  },
  {
    brand: "Chase",
    name: "Freedom Unlimited",
    image: "images/cards/chase-freedom-unlimited.webp",
    af: "$0",
    welcome: "$200 cash back",
    desc: "The no-fee everyday card that quietly beats most 2% flat-cash cards once you stack the points with a Sapphire.",
    benefits: [
      "1.5% cash back on every purchase",
      "5% on Chase Travel; 3% on dining and drugstores",
      "0% intro APR for 15 months on purchases",
      "Points combine with Sapphire/Ink for transfer-partner value",
    ],
    // Public page: the referral link returns 404 since Dec 2026. Put a new
    // referral link here when there is one.
    href: "https://creditcards.chase.com/cash-back-credit-cards/freedom/unlimited",
  },
  {
    brand: "Chase and United",
    name: "United MileagePlus",
    image: "images/cards/united-club.webp",
    af: "varies",
    welcome: "80k–100k miles",
    desc: "One link covers the whole United lineup — Explorer ($0 the first year, then $150), Quest ($350), or Club ($695). Pick the tier that matches how often you fly United.",
    benefits: [
      "Free first checked bag for cardholder + companion",
      "Priority boarding on every United flight",
      "25% back on inflight food, drinks & Wi-Fi",
      "The Club card adds United Club membership & Premier Access",
    ],
    // Public lineup page: the referral link returns 404 since Dec 2026. Put
    // a new referral link here when there is one.
    href: "https://creditcards.chase.com/travel-credit-cards/united",
  },
  {
    brand: "Chase and Marriott",
    name: "Ritz-Carlton Credit Card",
    image: "images/cards/marriott-bountiful.webp",
    af: "$0–$250",
    welcome: "Varies by card",
    cta: "Choose a card",
    desc: "What I carry now: I upgraded my Bonvoy Bountiful to the Ritz-Carlton card. Chase doesn't take new applications for the Ritz-Carlton, so the way in is a Marriott Bonvoy card you upgrade after a year. This link opens Chase's page for the whole Bonvoy lineup; pick the one that fits how often you stay at Marriott.",
    benefits: [
      "Choose Bonvoy Bold ($0), Boundless ($95) or Bountiful ($250)",
      "Boundless: a Free Night Award every year, up to 35k points",
      "Upgrade to the Ritz-Carlton ($450) after a year",
      "Ritz-Carlton: $300 yearly travel credit and Priority Pass",
    ],
    href: "https://www.referyourchasecard.com/252x/AX34ADN18M",
  },
  {
    brand: "Chase and Amazon",
    name: "Prime Visa",
    image: "images/cards/prime-visa.webp",
    af: "$0",
    welcome: "$200 Amazon gift card",
    desc: "If you're a Prime member, this is the only Amazon-spend card worth carrying. Stacks 5% on top of any Prime Day discount.",
    benefits: [
      "5% back at Amazon, Whole Foods, and Chase Travel",
      "2% back at gas, restaurants, and on transit / rideshare",
      "1% back on every other purchase",
      "No foreign transaction fees",
    ],
    href: "https://www.amazon.com/dp/BT00LN946S?externalReferenceId=20501fe0-77d0-4d52-b9ce-9c8ded8aac85",
  },
  {
    brand: "Capital One",
    name: "Venture X",
    image: "images/cards/venture-x.webp",
    af: "$395",
    welcome: "75k miles",
    desc: "Quietly the best mid-tier travel card on the market — flat 2x earn, $300 portal credit, lounge access, and a 10k anniversary bonus that effectively prices the AF at $95.",
    benefits: [
      "$300 annual Capital One Travel credit",
      "10k bonus miles every account anniversary",
      "Priority Pass + Capital One Lounges and Landings",
      "10x hotels/cars, 5x flights via Capital One Travel; 2x else",
    ],
    href: "https://i.capitalone.com/JdTk4YVGu",
  },
  {
    brand: "Capital One",
    name: "VentureOne Rewards",
    image: "images/cards/venture-one.webp",
    af: "$0",
    welcome: "40k miles",
    desc: "The no-fee version of Venture. Good for international purchases — no foreign transaction fees and the miles transfer to the same partners as the X.",
    benefits: [
      "1.25x miles on every purchase",
      "5x miles on hotels and rental cars via Capital One Travel",
      "No foreign transaction fees",
      "Transfer to 15+ airline & hotel partners",
    ],
    href: "https://i.capitalone.com/JBcfARJtb",
  },
  {
    brand: "Bilt and Cardless",
    name: "Bilt 2.0",
    image: "images/cards/bilt.webp",
    af: "$0 / $95 / $495",
    welcome: "$100–$300 Bilt Cash",
    desc: "The relaunched lineup has three tiers (Blue, Obsidian, Palladium), but the headline is the same: still the only no-fee way to earn points on rent.",
    benefits: [
      "Up to 1.25x points on rent and mortgage, no transaction fee",
      "Blue: 4x Bilt dining, 3x Bilt Travel; more on Obsidian/Palladium",
      "1:1 transfers to Hyatt, United, Alaska/Hawaiian, Marriott, and more",
      "Palladium adds Priority Pass and $400 in Bilt Travel hotel credits",
    ],
    href: "https://www.bilt.com/card?invite=DSXB23DA",
  },
  {
    brand: "Apple and Goldman Sachs",
    name: "Apple Card",
    image: "images/cards/apple-card.webp",
    af: "$0",
    welcome: "$75 Daily Cash",
    desc: "Best when paid with Apple Pay. The no-fee, no-fine-print structure is rare — and Daily Cash actually hits your account daily.",
    benefits: [
      "3% Daily Cash at Apple and select merchants (Uber, Nike, Walgreens…)",
      "2% Daily Cash on every Apple Pay purchase",
      "1% Daily Cash on every other purchase",
      "No fees of any kind, ever",
    ],
    href: "https://apple.co/referdailycash",
  },
  {
    brand: "Rakuten and Imprint",
    name: "Rakuten American Express Card",
    image: "images/cards/rakuten-card.webp",
    af: "$0",
    welcome: "$100 cash back",
    desc: "Stacks on top of normal Rakuten cash-back rates — effectively turns the Rakuten extension into a 5–10% back tool at participating stores.",
    benefits: [
      "Extra 4% cash back on Rakuten purchases (up to $10k/yr)",
      "Stacks with the Rakuten browser extension's normal rates",
      "No annual fee, no foreign transaction fees",
      "Quarterly payout via PayPal or Big Fat Check",
    ],
    href: "https://r.imprint.co/JDBxwN",
  },
];

const ISSUERS = ["American Express", "Chase", "Capital One"];
const issuerOf = (c) => ISSUERS.find(i => c.brand.startsWith(i)) || "Other";

function RewardsCardsApp() {
  const [issuer, setIssuer] = React.useState("All");
  const filters = ["All", ...ISSUERS, "Other"];
  const shown = issuer === "All" ? CARDS : CARDS.filter(c => issuerOf(c) === issuer);

  return (
    <>
      <SiteNav active="rewards" />

      <main className="container">
        <PageHead
          crumb={{ href: "rewards.html", label: "Referrals" }}
          title="Credit cards"
          art={<CardFan className="head-fan" cards={[
            "images/cards/amex-gold.webp",
            "images/cards/amex-platinum.webp",
            "images/cards/rakuten-card.webp",
          ]} />}
          lead="The cards I carry, roughly in the order I'd recommend them. Most links are referrals: you get the welcome offer, I get a small bonus. Offers rotate, so treat the numbers as a recent baseline; the issuer's page shows what's live the day you apply."
        >
          <div className="note-line">
            <span><span className="live-dot" aria-hidden="true" /> {CARDS.length} cards</span>
            <span>Every application is a hard credit pull</span>
            <span>Chase's 5/24 rule applies</span>
          </div>
        </PageHead>

        <section>
          <div className="list-bar">
            <div className="filters" aria-label="Filter by issuer">
              {filters.map(f => (
                <button key={f} type="button" className={"chip" + (issuer === f ? " is-on" : "")}
                        aria-pressed={issuer === f} onClick={() => setIssuer(f)}>
                  {f} <span className="chip-n num">{f === "All" ? CARDS.length : CARDS.filter(c => issuerOf(c) === f).length}</span>
                </button>
              ))}
            </div>
            <span className="meta num">{shown.length} of {CARDS.length}</span>
          </div>
          <div className="offers">
            {shown.map((c) => (
              <OfferRow
                key={c.brand + c.name}
                media="card"
                image={c.image}
                brand={c.brand}
                name={c.name}
                desc={c.desc}
                perks={c.benefits}
                figureLabel="Welcome offer"
                figure={c.welcome === "—" ? "None right now" : c.welcome}
                figureNote={c.af === "$0" ? "No annual fee" : `Annual fee ${c.af}`}
                href={c.href}
                cta={c.cta || "Apply"}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="fineprint">
            <p><strong>About 5/24.</strong> Chase denies most applications if you've opened five or more cards with any bank in the last 24 months. If you're new to this, start with Chase.</p>
            <p><strong>About welcome offers.</strong> Issuers rotate sign-up bonuses constantly. The figures above are a recent snapshot, not a promise; the issuer's page shows the live offer when you apply.</p>
            <p><strong>About credit pulls.</strong> Each application is a hard pull, usually a few points that recover within months. Skip these if you're about to apply for a mortgage.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

mountApp(<RewardsCardsApp />);

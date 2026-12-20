/* global React, SiteNav, SiteFooter, PageHead, Arrow, CardFan, LogoWall, mountApp */

/* The hub: one big door for the cards (a fanned hand of the real cards)
   and two smaller ones for banks and coupons (the real brand tiles). */
const FAN = [
  "images/cards/chase-sapphire-reserve.webp",
  "images/cards/rakuten-card.webp",
  "images/cards/amex-platinum.webp",
  "images/cards/amex-gold.webp",
  "images/cards/venture-x.webp",
];
const BANK_LOGOS = [
  "images/logos/schwab.png",
  "images/Capital-One.svg",
  "images/logos/robinhood.png",
];
const COUPON_LOGOS = [
  "images/logos/rakuten.png", "images/logos/capitalone-shopping.png", "images/logos/prime.png",
  "images/logos/kindle.png", "images/logos/audible.png", "images/logos/ubereats.png",
  "images/logos/doordash.png", "images/logos/copilot.png", "images/logos/claude.png",
  "images/logos/deleteme.svg", "images/logos/airbnb.png", "images/logos/uber.png",
  "images/logos/lyft.png",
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
          <div className="hub">
            <a className="hub-card hub-card--cards spot" href="rewards-cards.html">
              <CardFan cards={FAN} className="hub-fan" />
              <div className="hub-text">
                <div className="hub-title">
                  <h2>Credit cards</h2>
                  <span className="tag num">15 cards</span>
                </div>
                <p>Fifteen cards I'd recommend to a friend, from Amex, Chase, Capital One, Bilt, Apple and Rakuten, each with its welcome offer and the perks worth knowing. Welcome offers run as high as 175k Amex points.</p>
                <span className="hub-go">See the cards <Arrow /></span>
              </div>
            </a>

            <a className="hub-card spot" href="rewards-banking.html">
              <LogoWall logos={BANK_LOGOS} className="logo-wall--lg" />
              <div className="hub-text">
                <div className="hub-title">
                  <h2>Bank accounts</h2>
                  <span className="tag num">4 accounts</span>
                </div>
                <p>Schwab checking and brokerage (up to $1,000), Capital One 360 checking ($300) and savings (up to $1,500), and Robinhood gift stock. No monthly fees.</p>
                <span className="hub-go">See the accounts <Arrow /></span>
              </div>
            </a>

            <a className="hub-card spot" href="rewards-coupons.html">
              <LogoWall logos={COUPON_LOGOS} className="logo-wall--7" />
              <div className="hub-text">
                <div className="hub-title">
                  <h2>Coupon codes</h2>
                  <span className="tag num">13 offers</span>
                </div>
                <p>Codes and links for things I use, from Rakuten and Amazon to Uber Eats, Claude, Airbnb and Lyft. Copy a code in one click.</p>
                <span className="hub-go">See the codes <Arrow /></span>
              </div>
            </a>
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

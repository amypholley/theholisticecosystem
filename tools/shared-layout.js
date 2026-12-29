"use strict";

// One site-wide source for Digital Products, podcasts and social links.
const digitalProductsUrl = "https://payhip.com/TheHolisticEcosystem";
const bucksAndCentsUrl = "https://jamieth2032.substack.com/s/bucks-and-cents-with-jamie";

const podcasts = [
  {
    title: "Living and Coping with Illness",
    logo: "/assets/living-with-illness-footer.webp",
    alt: "Living and Coping with Illness podcast logo",
    description: "Podcast now available on Apple and Spotify",
    links: [
      ["Listen on Apple Podcasts", "https://podcasts.apple.com/us/podcast/living-with-illness/id1866364922"],
      ["Listen on Spotify", "https://open.spotify.com/show/2nnjxcA8mdLrF03p9VdhO8"],
      ["Amazon Music", "https://q4k0kx5j.r.us-east-1.awstrack.me/L0/https:%2F%2Fmusic.amazon.com%2Fpodcasts%2F095eec77-45c7-45d1-bf3a-0b830cd52e8d/1/0100019f07009d58-411e94fc-604e-4a72-a12d-ab623ab87fc2-000000/0C_VrcrN823wiQS-3vC4TUXRoxc=473"],
      ["Listen on iHeartRadio", "https://iheart.com/podcast/336057171/"]
    ]
  },
  {
    title: "Bucks and Cents with Jamie",
    logo: "/assets/bucks-and-cents-footer.webp",
    alt: "Bucks and Cents with Jamie podcast logo",
    logoHref: bucksAndCentsUrl,
    links: [["Listen on Spotify", "https://open.spotify.com/show/0f3tplrO1JEo9JnHLH0HIl"], ["Listen on Substack", bucksAndCentsUrl], ["Amazon Music", "https://music.amazon.com/podcasts/94c8c44a-2b96-4880-9500-67c246e09095/bucks-and-cents-with-jamie?ref=dm_sh_XLfitwxfaBJngizq2YyF5xGNQ"]]
  }
];

const socials = [
  ["Substack", "S", "https://jamieth2032.substack.com/", "Substack"],
  ["Facebook", "f", "https://www.facebook.com/healthandhabitscoach/", "Healthy Body, Healthy Minds on Facebook"],
  ["Instagram", "IG", "https://www.instagram.com/jamieh_mentalhealthcoach/", "Instagram"],
  ["Threads", "@", "https://www.threads.com/@jamieh_mentalhealthcoach", "Threads"]
];

function podcastMarkup(podcast, index) {
  const logo = `<img class="podcast-logo" src="${podcast.logo}" alt="${podcast.alt}" width="512" height="512" loading="lazy" decoding="async" />`;
  return `<article class="podcast site-podcast"${index === 0 ? ' id="podcast"' : ""}>
          ${podcast.logoHref ? `<a class="podcast-logo-link" href="${podcast.logoHref}" target="_blank" rel="noopener noreferrer">${logo}</a>` : logo}
          <h2 class="podcast-title">${podcast.title}</h2>
          ${podcast.description ? `<p>${podcast.description}</p>` : ""}
          <div class="podcast-links">
            ${podcast.links.map(([label, href]) => `<a class="podcast-link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`).join("\n            ")}
          </div>
        </article>`;
}

function sharedFooter(disclaimer) {
  // Preserve the exact disclaimer text and markup for each individual page.
  return `<footer class="site-footer">
      <div class="footer-inner">
        <section class="site-podcasts" aria-label="Podcasts">
        ${podcasts.map(podcastMarkup).join("\n        ")}
        </section>
        <div class="social-links" aria-label="Social media links">
          ${socials.map(([label, symbol, href, title]) => `<a href="${href}" aria-label="${title}" target="_blank" rel="noopener noreferrer"><span class="social-icon" aria-hidden="true">${symbol}</span><span>${label}</span></a>`).join("\n          ")}
        </div>
        ${disclaimer}
      </div>
    </footer>`;
}

function withSharedLayout(html) {
  // Only actual site pages have this header/footer. Redirect-only pages remain untouched.
  const headerPattern = /<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>[\s\S]*?<\/header>/i;
  let updated = html.replace(headerPattern, header => header.replace(
    /(<a\b[^>]*href=")https:\/\/theholisticecosystemmerch\.com\/?("[^>]*>)\s*Merch\s*(<\/a>)/gi,
    (_, before, after, close) => before + digitalProductsUrl + after + "Digital Products" + close
  ));
  const footerPattern = /<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"[^>]*>[\s\S]*?<\/footer>/i;
  updated = updated.replace(footerPattern, footer => {
    const disclaimer = footer.match(/<p\b[^>]*class="[^"]*\bdisclaimer\b[^"]*"[^>]*>[\s\S]*?<\/p>/i)?.[0];
    if (!disclaimer) throw new Error("Site footer is missing its existing disclaimer");
    return sharedFooter(disclaimer);
  });
  if (footerPattern.test(updated) && !updated.includes('href="/site-shared.css"')) {
    updated = updated.replace(/<\/head>/i, '  <link rel="stylesheet" href="/site-shared.css" />\n  </head>');
  }
  return updated;
}

module.exports = { digitalProductsUrl, withSharedLayout };

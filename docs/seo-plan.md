# Organic search plan for sascabmicro.com

Goal: people who search for Sascab, its founders or the problems our chips solve find the site and
reach a form or the 15-minute call. Organic search is slow: expect brand and founder-name results in
2 to 6 weeks after launch, and topic results over 3 to 9 months of steady publishing.

## Already in the site (on the redesign branch)

- `sitemap.xml` with every English and Spanish page, and `robots.txt` that points to it.
- A canonical URL and `hreflang` pairs (English at the root, Spanish under `/es/`) on every page.
- Organization structured data (schema.org) with the founders, Julio César Izquierdo Azuara and
  Bernardo Fuentes Pérez, and the company LinkedIn page as `sameAs`.
- About page that names both founders in its title, description, text and headings.
- One page per chip (20), three technical notes and a downloadable guide: each is a page that can
  rank for its own search terms.
- Redirects from every old URL, so links to the old site keep their value.
- Lighthouse SEO, accessibility and best-practices checks in the release gate.

## Week 1 after launch (Julio, about 1 hour)

1. **Google Search Console.** Add the domain property `sascabmicro.com`, verify it with the DNS TXT
   record at the domain registrar, and submit `https://sascabmicro.com/sitemap.xml`. Then use
   URL inspection on the home page and the About page and request indexing.
2. **Bing Webmaster Tools.** Import the property from Search Console (one click) and submit the
   same sitemap. Bing also feeds DuckDuckGo and several AI assistants.
3. **Google Business Profile.** Only if Sascab has an address it can show or a service-area setup;
   otherwise skip it.
4. **Personal LinkedIn profiles.** Julio and Bernardo set Sascab Microsystems as the current
   position, linked to the company page, and add `https://sascabmicro.com/about/` in the contact
   info. Google connects a name to a company through these links.
5. **Company LinkedIn page.** Add the website URL and post the launch with a link to the site.

## Every month (a few hours)

- **One technical note.** 800 to 1,500 words on a question a buyer actually asks (for example:
  "How much power does an ECG front end spend on the radio?", "What a flight termination system must
  do when the link is lost", "Tiny Tapeout versus an MPW run"). Each note links to one or two chip
  pages and ends with the call or the quote form. Publish English first, Spanish when ready.
- **Two to four links from relevant places.** Tiny Tapeout project pages (link the GDS and the
  repository to the site), GitHub repository READMEs for the open cores, the ITF program directory,
  university and IEEE chapter pages, talks and podcasts. One relevant link is worth more than many
  directory listings; never buy links.
- **Search Console review.** Check which queries bring impressions but few clicks, and rewrite those
  page titles and descriptions; check that no page is excluded from the index.

## Pages worth adding next

- A page per service (RTL design and verification, RTL to GDS and tapeout, training) with its own
  price and process, so each can rank on its own terms.
- A short Spanish-language page for Mexican buyers that searches "diseño de chips en México" can find.
- A press or media page with the founders' photos and short bios, once there is coverage to show.

## What not to do

- No keyword stuffing, hidden text or generated filler pages: they get the site demoted.
- No claims without a source in the repository: certifications, customer logos or figures we cannot
  show.
- No paid link schemes or directory networks.

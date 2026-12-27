# RankMind website

The public site at https://www.rankmind.net, in Hebrew, for businesses in Israel.

It is plain HTML, CSS and JavaScript. GitHub Pages builds it with Jekyll on every push to `master`, so the header, footer and page shell are each written once.

| Where | What |
| --- | --- |
| `index.html`, `pages/` | The text of each page |
| `_includes/` | Header, footer, price box, closing section, structured data |
| `_layouts/default.html` | The shell around every page |
| `_config.yml` | Phone number, WhatsApp, email, analytics ID |
| `static/` | Styles, script, fonts, logo |

- **Change the phone number:** edit `_config.yml`, then `static/js/site.js` (form error text) and the description in `pages/contact.html`.
- **Change the price:** edit `_includes/price.html`, then the title and description in `pages/pricing.html`.
- **Old addresses** such as `/Services/` and `/he/Pricing/` forward to the new pages through `redirect_from` at the top of each page.
- **The site before the redesign** is kept on the branch `backup/original-site-2026-12-27`.

To run it locally: `gem install github-pages webrick`, then `jekyll serve`.

# RankMind website

The public site at https://www.rankmind.net, in Hebrew, for businesses in Israel.

It is plain HTML, CSS and JavaScript. GitHub Pages builds it with Jekyll on every push to `master`, so the header, footer and page shell are each written once.

| Where | What |
| --- | --- |
| `index.html`, `pages/` | The text of each page |
| `pages/blog.html`, `_posts/` | The blog list, and one file for each article |
| `_includes/art/` | One drawing for each article, shown on its card in the blog list |
| `_includes/play/`, `static/js/play.js`, `static/css/play.css` | The interactive parts. A page that uses one needs `play: true` at the top |
| `_includes/` | Header, footer, price box, closing section, structured data |
| `_layouts/default.html` | The shell around every page |
| `_config.yml` | Phone number, WhatsApp, email, analytics ID |
| `static/` | Styles, script, fonts, logo |

- **Change the phone number:** edit `_config.yml`, then `static/js/site.js` (form error text) and the description in `pages/contact.html`.
- **Change the price:** edit `_includes/price.html`, then the title and description in `pages/pricing.html`.
- **Add an article:** copy a file in `_posts/`, name it `YYYY-MM-DD-short-english-name.html`, and set `permalink` to `/blog/short-english-name/`. Every claim with a number needs a source, listed under `sources`. The blog list, sitemap, feed and structured data update by themselves.
- **Old addresses** such as `/Services/` and `/he/Pricing/` forward to the new pages through `redirect_from` at the top of each page.
- **The site before the redesign** is kept on the branch `backup/original-site-2026-12-27`.

To run it locally: `gem install github-pages webrick`, then `jekyll serve`.

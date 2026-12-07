# shivayemodi.github.io

Personal portfolio of Shivaye Modi, a software developer working on .NET/WPF desktop tools and cloud automation for CAD workflows. Live at **https://shivayemodi.github.io**.

![Home page](website_images/index.png)

![Work page](website_images/projects.png)

## What's on the site

| Page | Content |
| --- | --- |
| Home (`index.html`) | Intro, what I do, and the project list |
| About | Background, from physics at IIT Delhi to software |
| Skills | Desktop and CAD, web and cloud, ML and computer vision, iOS |
| Work (`projects.html`) | The project list, each linking to its own page |
| Experience | Roles at AMC Bridge, ProtoTech Solutions, Chegg and IIT Delhi, with logos |
| Releases | Published software releases, like `switch-linux-wallpaper` |
| Say hello (`contact.html`) | Email, LinkedIn and GitHub |

Project pages in `projects/`:

- **Single Image Haze Removal**: the dark channel prior built from scratch in Python, with an in-browser demo
- **Rice Pest Detection**: a YOLO detector for four rice pests in phone photos
- **Twitter Post Automation**: a bot posting tech memes with Gemini-written captions, run by GitHub Actions
- **Reading spin of packed rings**: measuring the spin of 175 packed rings from video with OpenCV

`projects/iras.html` is only a redirect to the rings page, kept so old links still work.

## How it's built

A small Jekyll site, built and hosted by GitHub Pages, with no JavaScript framework and no build step of its own.

| Path | What it holds |
| --- | --- |
| `_config.yml` | Site title, description, analytics ID, resume link, social links, plugins |
| `_layouts/default.html` | The page shell every page uses |
| `_includes/head.html` | Meta tags, favicon, font, stylesheet and Google Analytics |
| `_includes/nav.html`, `footer.html` | Header menu and footer |
| `_includes/work-list.html` | The project list, shared by the home and Work pages |
| `_includes/icon-*.html` | Inline GitHub, LinkedIn and mail icons |
| `*.html`, `projects/*.html` | Page content, each with front matter (`title`, `nav`, `description`) |
| `404.html` | The "page not found" page |
| `assets/css/style.css` | All styles, including the green theme |
| `assets/js/main.js` | Mobile menu, header shadow, and gentle motion |
| `assets/img/` | Photos, logos, app icons, the link-preview card and project media |
| `site.webmanifest`, `favicon.png` | App name and icons for browsers and home screens |
| `website_images/` | The screenshots in this README (not published) |

Plugins (both supported by GitHub Pages): `jekyll-seo-tag` writes titles, descriptions, canonical links and Open Graph tags; `jekyll-sitemap` writes `sitemap.xml`.

### Motion

`main.js` fades blocks up as they scroll into view and counts up numbers in `.stat-value` elements (like `175` or `80%`). Both are skipped when the visitor has asked for reduced motion, so the page is fully static for them. Anything already on screen at load is left alone, so nothing blinks.

## Run it locally

Needs Ruby. Then:

```sh
gem install bundler github-pages
jekyll serve
```

and open http://localhost:4000.

## Build check

`.github/workflows/build-check.yml` runs on every pull request and every push to `main`. It builds the site with the same builder GitHub Pages uses, then runs [html-proofer](https://github.com/gjtorikian/html-proofer) on the output to catch broken internal links, missing images and missing scripts. External links are not checked, since sites like LinkedIn block automated requests.

## Add a page

Create `name.html` with front matter, and add a link in `_includes/nav.html` if it belongs in the menu:

```html
---
title: Name
nav: name
description: One sentence for search results and link previews.
---
<div class="wrap">
  <header class="page-head"><h1>Name</h1></header>
</div>
```

## Add a project

1. Copy one of the pages in `projects/` and keep `nav: projects` in its front matter, so **Work** stays highlighted.
2. Put its images in `assets/img/project/<name>/`, including an 800×450 tile image for the project list.
3. Add an `<li>` for it to `_includes/work-list.html`. It then shows on both the home and Work pages.

## License

[MIT](LICENSE)

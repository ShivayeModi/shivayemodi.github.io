# shivayemodi.github.io

Personal portfolio of Shivaye Modi, a software developer working on .NET/WPF desktop tools and cloud automation for CAD workflows. The site has a terminal look and is live at **https://shivayemodi.github.io**.

![Home page](website_images/index.png)

![Projects page](website_images/projects.png)

## How it's built

A small Jekyll site, built and hosted by GitHub Pages, with no JavaScript framework and no build step of its own.

| Path | What it holds |
| --- | --- |
| `_config.yml` | Site title, description, analytics ID, resume link, plugins |
| `_layouts/default.html` | The page shell every page uses |
| `_includes/` | Shared `<head>`, navbar, footer and terminal-window header |
| `*.html`, `projects/*.html` | Page content, each with front matter (`title`, `nav`, `description`) |
| `assets/css/style.css` | All styles |
| `assets/js/main.js` | Typing effect, mobile menu, navbar shadow |

Plugins (both supported by GitHub Pages): `jekyll-seo-tag` writes titles, descriptions, canonical links and Open Graph tags; `jekyll-sitemap` writes `sitemap.xml`.

## Run it locally

Needs Ruby. Then:

```sh
gem install bundler github-pages
jekyll serve
```

and open http://localhost:4000.

## Add a page

Create `name.html` with front matter, and add a link in `_includes/nav.html` if it belongs in the menu:

```html
---
title: Name
nav: name
description: One sentence for search results and link previews.
---
<section class="section page-section">
  <div class="container">...</div>
</section>
```

# shivayemodi.github.io

Personal portfolio of Shivaye Modi, a software developer working on .NET/WPF desktop tools and cloud automation for CAD workflows. Live at **https://shivayemodi.github.io**.

![Home page](website_images/index.png)

![Projects page](website_images/projects.png)

## How it's built

A small Jekyll site, built and hosted by GitHub Pages, with no JavaScript framework and no build step of its own.

| Path | What it holds |
| --- | --- |
| `_config.yml` | Site title, description, analytics ID, resume link, plugins |
| `_layouts/default.html` | The page shell every page uses |
| `_includes/` | Shared `<head>`, header, footer and the project list |
| `*.html`, `projects/*.html` | Page content, each with front matter (`title`, `nav`, `description`) |
| `assets/css/style.css` | All styles |
| `assets/js/main.js` | Mobile menu and header shadow |

Plugins (both supported by GitHub Pages): `jekyll-seo-tag` writes titles, descriptions, canonical links and Open Graph tags; `jekyll-sitemap` writes `sitemap.xml`.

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

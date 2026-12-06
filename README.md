# Yuhang Han’s academic homepage

The site uses [bighuang624's AcadHomepage template](https://github.com/bighuang624/bighuang624.github.io), based on [AcadHomepage](https://github.com/RayeRen/acad-homepage.github.io). The [template license](LICENSE-TEMPLATE) is included in this repository.

## Local preview

Use Ruby 3.3 and Bundler, then run the development server.

```sh
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000/`. Run `JEKYLL_ENV=production bundle exec jekyll build` to generate the static site in `_site/`.

## Edit the homepage

- Update the sidebar, canonical URL, and Scholar profile in `_config.yml`.
- Edit the biography in `_pages/includes/intro.md`.
- Edit published work in `_data/publications.json`, and news, research interests, experience, and service in `_data/academic.json`.
- Update the navigation in `_data/navigation.yml`. Figures, logos, and the CV are stored at their existing website paths.

Changes on `main` deploy through the existing GitHub Pages workflow. Its `npm run build` step runs Jekyll and writes the publishable files to `dist/`. The [Scholar crawler](google_scholar_crawler/README.md) still refreshes the citation snapshot on its existing schedule.

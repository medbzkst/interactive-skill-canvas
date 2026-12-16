# moe-dataflow.com

Personal research site of Mohamed Bouaziz: a landing page plus nine interactive paper pages.

Plain static HTML, CSS and JavaScript. No build step.

- `site/index.html`: landing page. Its content (papers, experience, teaching, repos) lives in `site/assets/site.js`.
- `site/work/<paper>/index.html`: one self-contained interactive page per paper.
- `site/docs`, `site/papers`, `site/posters`: resume, paper PDFs, slides and posters.
- `resume/`: LaTeX source of the resume (autoCV template). Build it, then copy `cv.pdf` to `site/docs/resume.pdf`:

  ```bash
  cd resume && pdflatex cv && bibtex cv1-blx && pdflatex cv && pdflatex cv
  ```

Preview locally:

```bash
python3 -m http.server 8080 --directory site
```

Pushing to `main` deploys `site/` to GitHub Pages (`.github/workflows/deploy.yml`).

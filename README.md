# The AppSec Dispatch: portfolio website

Static site: plain HTML, CSS and JavaScript, no build step and no frameworks. (The npm packages are only for the chat backend below.)

```
docs/                           the published site (only this folder is served)
  index.html                      all page content
  css/styles.css                  all styling
  js/config.js                    settings you edit (chat agent IDs, experience dates, starter questions)
  js/script.js                    page behaviour
  assets/portrait-westminster.jpg front-page photo
README.md                       repo docs, deliberately outside docs/ so it is not served
```

## Run locally
Any static server works, for example `python3 -m http.server 8080 --directory docs`, then open http://localhost:8080.
Opening `docs/index.html` directly from disk also works.

## Deploy (GitHub Pages)
1. Push the repo to `vizkov/portfolio`. The site lives in `docs/`, so `README.md` and anything else at the root is not published.
2. Repo **Settings → Pages**: deploy from branch `main`, folder `/docs`. Do not choose `/ (root)`, or `README.md` gets served.
3. Optional custom domain: add it under Pages, and add the same domain to the Dialogflow Messenger allowlist.

Netlify, Cloudflare Pages and Vercel work the same way: set the publish directory to `docs`, with no build command.

## What the JavaScript does
| Feature | Where |
|---|---|
| "Vol. VI · No. 6": years · months of experience, updates monthly | `config.js` → `experience` |
| Expand/collapse: record entries, case studies, features, skill groups | `script.js` |
| `#F-01` … links (stat tiles, chat) open the case study, then scroll to it | `script.js` → `goTo` |
| "In this edition" strip under the masthead: highlights the current section; a copy slides down from the top edge once the strip scrolls away | `script.js` → `mark` |
| Headline lines sized to the full column width | `script.js` → `fit` |
| Fade-in on scroll (off when the visitor prefers reduced motion) | `script.js` → `reveal` |
| Chat assistant | see below |

## Chat assistant ("Ask the Press")
The chat bubble on this site is an AI assistant that lets a recruiter or hiring manager ask what they would ask in a first conversation. It answers from public content only: the page, written answers, Medium posts and public GitHub projects, including their source code. It is built with plain JavaScript on the page and a Cloudflare Worker behind it (retrieval-augmented generation). This site and its assistant are Saksham Chawla’s own project.

```mermaid
flowchart LR
  V[Visitor] --> P[Chat panel on the page]
  P -->|starter chip| W1[Written answer, no AI]
  P -->|typed question or job description| API[Cloudflare Worker]
  API --> Q[Model rewrites the question into a search]
  Q --> S[Keyword + semantic search]
  Q -->|code questions| G[Open up to 2 files from GitHub]
  G --> M
  K[(knowledge.json: site, answers, posts, READMEs)] --> S
  S -->|only the relevant passages| M[Language model on Workers AI]
  M --> C[Checks in code: links, quotes, fallbacks]
  C --> P
```

| Visitor does | What answers |
|---|---|
| Clicks a starter chip, or types one of those questions exactly | The written answer in `config.js`, with its links |
| Types any other question, or clicks a suggested follow-up | The AI, from the passages search selected |
| Picks "See how he fits your role" and pastes a job description | The AI lists requirements, quotes evidence for each, then re-checks it. Only verified matches are shown |
| Asks something the content does not cover | A fixed reply pointing to the contact section |
| Anything, while the AI is unreachable | Written answers still work (chips and identical questions). Other typed text gets a greeting, or a reply that live answers are unavailable with the email address |

**Retrieval.** A first call to a second model (`PLAN_MODEL`) rewrites the question using the last three exchanges and the field's own terms. BM25 keyword ranking and embedding similarity are then merged by rank, and only the selected passages go to the model. Code is opened only when the question asks about code or how something is built: a project named in the question wins, then the model's choice, then the closest README. A further call picks up to two files from a list made at build time, and the Worker reads them from GitHub. Forked projects' code is not read. A project with no source code is presented as notes or a design. Job topic tags help the search but are not shown to the model.

**Safeguards**
- The model's reply is treated as untrusted: shown as text, never as HTML.
- Links come from passages the model was given; in role matches, each quote must really appear in the passage.
- Lines that look like credentials are removed from code before the model sees it.
- Visitor input, page content and code are marked as data, and instructions inside them are to be ignored. Prompt injection cannot be ruled out, so nothing private is in the knowledge file.
- Allowed origins, input size limits, per-IP rate limits and capped reply length. A script can fake the origin; the Workers Free plan caps spend.
- The Worker stores no questions or job descriptions. They are sent to the model provider.
- A Medium post that reports itself deleted is no longer used.

**Settings.** `chat.endpoint` in `docs/js/config.js` turns the AI on. `starters` (chips) and `topics` (typed only) hold the written answers. The older Dialogflow CX hook remains in the code, unused while its IDs are `YOUR_…` placeholders.

## Chat knowledge file
`npm run knowledge` (run `npm install` once first) writes `worker/knowledge.json` and `worker/files.json` (neither committed). The first holds the text of `docs/index.html`, the written chat answers, Medium posts and the README of every public `github.com/vizkov` repo; the second lists the source files the backend may open. It uses GitHub's unauthenticated API, which allows about 60 requests an hour.
- Run it again after changing the page, a post or a README.
- Everything in it is effectively public: the assistant can repeat it to any visitor.
- Medium's feed returns only the latest 10 posts, so `content/medium/` keeps a copy of each post. Commit those files. To add an older post by hand, add a `<slug>.json` there with `title`, `url`, `published` and `html`. Runs add new posts and pick up edits, but never delete: after removing a post on Medium, delete its file.
- The backend skips a Medium post whose page says it is gone. Medium may block that check, so still delete the file.

## AI backend (Cloudflare Worker)
`POST /ask` takes `{"question": "…", "history": [{"q", "a"}]}` and returns `{"answer": "…", "links": [{"href", "label"}], "followups": ["…"]}` (up to 2 suggested next questions, shown as chips). For each question it picks the relevant passages (keyword search combined with semantic search), sends only those plus the question to the model, and links only to passages it sent.

`POST /fit` takes `{"jobDescription": "…"}` (80 to 4000 characters) and returns only the requirements that the site, posts or own projects show evidence for: `{"matches": [{"requirement", "evidence", "source", "link"}]}`. It makes three or four model calls: extract, judge (asked a second time about anything without a usable quote) and verify.

Semantic search uses the embedding model in `EMBED_MODEL`. Passage vectors are computed on the first request after a content change and kept in KV. Settings are in `wrangler.jsonc`.

| Step | Command or edit |
|---|---|
| Test | `npm test` |
| Sign in (once) | `npx wrangler login` |
| Run locally (uses your real AI allowance) | `npm run dev`, set `chat.endpoint` to `http://localhost:8787/ask`, and serve `docs/` on port 8080 |
| Deploy | `npm run deploy` (rebuilds the knowledge file first) |
| Connect the site | set `chat.endpoint` in `docs/js/config.js` to the deployed address plus `/ask` |

- Redeploy after content changes, including edits to the chat answers.
- Starter chips, and typed questions identical to a written one, show your text without calling the model. Your answers are also given to the model as source material.
- If the content has no answer, a fixed reply points to the contact section.
- Limits: allowed origins, 200-character questions, 5 questions and 2 role matches a minute per IP, capped answer length. A script can fake the origin, so stay on the Workers Free plan, where requests fail instead of billing once the daily allowance is used.
- Questions are sent to the model provider and are not stored by the Worker.

## Editing content
- **Text:** edit `docs/index.html` directly.
- **Styling:** classes named `x1`, `x2`, … were generated from the design and live in `docs/css/styles.css`. Hand-written rules (chat, reveal, print) are at the end of that file.
- **Chat link targets:** each work entry and feature item has its own `id` (`job-…`, `edu-…`, `project-…`, `volunteering-…`). Give new entries one, and keep them if the page is regenerated from the design.
- **Expandable sections:** these are marked with `data-js="…"` attributes. Keep those attributes when editing, or the toggles stop working.

## Security headers (recommended)
The site uses no inline scripts or inline `style` attributes, so a strict policy works:

```
Content-Security-Policy: default-src 'self';
  script-src 'self' https://www.gstatic.com;
  style-src 'self' https://fonts.googleapis.com https://www.gstatic.com;
  font-src https://fonts.gstatic.com;
  img-src 'self' data: https:;
  connect-src 'self' https://YOUR-WORKER.workers.dev https://dialogflow.googleapis.com https://*.googleapis.com;
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

Notes on this policy:
- **Without the chat widget:** remove the gstatic and googleapis entries.
- **Before relying on it:** check the browser console once the live widget is connected. Google's widget may need extra hosts.
- **On GitHub Pages:** you can't set response headers there. Use a `<meta http-equiv="Content-Security-Policy">` tag (`frame-ancestors` is ignored in a meta tag), or host on Netlify or Cloudflare Pages.

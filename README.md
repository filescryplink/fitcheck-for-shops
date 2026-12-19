# FitCheck for Shops

**AI virtual try-on for small fashion shops — with a Fit-Score that cuts size-related returns.**

Built for HackTheFashion Global'26 (Try-On Commerce track) on the
[Clothsy AI try-on API](https://clothsyai.fabricvton.com/docs/api/).

## The problem

Small fashion shops lose margin twice on returns: shipping both ways, and
stock that comes back unsellable. The biggest driver is size uncertainty —
shoppers cannot tell how a garment will look or fit on *their* body.

## What it does

1. **Shop catalog** — a small-shop storefront where every product has a
   one-tap "Try on" button.
2. **Virtual fitting room** — the shopper uploads one full-length photo
   (re-encoded in the browser to JPEG, metadata dropped), ticks explicit
   consent, and the server calls Clothsy AI:
   `POST /images` (upload, free, reusable 24h) → `POST /tryons` with the
   garment image URL + product title → poll `GET /tryons/{id}` until
   `resultUrl` is ready. The API key lives only in the server environment
   (`CLOTHSY_API_KEY`), never in browser code.
3. **Fit-Score + size recommendation** — a transparent rule-based score
   from the shopper's height/weight/usual size and the garment's cut
   (relaxed / regular / oversized), with the reasoning shown on screen.
   Ordering the recommended size first is what reduces returns.
4. **Shop dashboard** — try-on → purchase funnel metrics and a
   returns-savings estimator (orders × return rate × cost per return).
5. **Embed snippet** — one script tag adds the fitting room to any
   product page.

## Demo mode

Without `CLOTHSY_API_KEY` the app runs in an honest demo mode: the full
flow works, the result panel shows the garment preview and says so, and no
try-on credits are burned. Set the key on the server and the same flow
returns real AI try-on images, labelled "AI-generated try-on image".

## Run it

```bash
npm test          # syntax check for the API functions
npx vercel dev    # local dev with /api/tryon and /api/health
```

Environment:

| Variable | Purpose |
| --- | --- |
| `CLOTHSY_API_KEY` | Clothsy AI API key (server-only). Omit for demo mode. |

Deploy: any Vercel project from this folder (`public/` static site +
`api/` serverless functions). `GET /api/health` reports live vs demo mode.

## Privacy

Photos are uploaded only after explicit adult consent, sent to Clothsy AI
for try-on generation, and deleted automatically within 35 days (uploaded
image ids expire after 24 hours). Results are AI-generated and labelled.

## License

MIT

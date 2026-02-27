# Free Tools Marketing Filter Generator

Standalone web app for generating, importing, filtering, and exporting keyword opportunity datasets for free-tools marketing research.

## What it does
- Filter by query with match modes (`contains`, `starts with`, `ends with`, `exact`) and comma/newline-separated OR terms
- Exclude terms via comma/newline list and filter by word-count range
- Multi-select filter by source, category, API type, intent, and build difficulty
- Filter by volume, KD, trend, and opportunity score thresholds
- Sort and paginate large datasets
- Export filtered rows to CSV or JSON
- Import CSV/JSON datasets
- Generate synthetic datasets (thousands of rows) for UI/workflow testing

## Run locally
1. Open `index.html` directly in a browser, or
2. Serve the folder locally:

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000`.

## Files
- `index.html` - app UI
- `styles.css` - styling and responsive layout
- `app.js` - filtering logic, scoring, import/export, synthetic generator

## Notes
- This repo is intentionally static so it can be hosted easily (including GitHub Pages).
- Real keyword enrichment (volume/KD/trend at scale) should be handled by a backend ingestion pipeline and imported here as CSV/JSON.

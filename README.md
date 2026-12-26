# Tower Island / מגדל על האי

HTML5 tower-stacking arcade game.

- `index.html` + `a/` – the game as served by Netlify (images split into files).
- `netlify/functions/` + `lib/core.mjs` – friends board and cloud save (Netlify Functions + Netlify Blobs).
- `backup/tower_island_single_file.html` – full single-file copy of the same version (works offline, can be shared as one file).

## חשוב לכל צ׳אט שעובד על המשחק
- הקובץ backup/tower_island_single_file.html הוא המקור. כל שינוי נעשה בו, ומשם בונים את index.html.
- אסור לשנות רק את index.html: הגרסה הבאה תדרוס את השינוי (כך אבד מונה המשחקים בגרסה 184).
- לפני כל העלאה: git pull, ולוודא שהגיבוי זהה לאתר.

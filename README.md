# Pull List (thatonedrawer.com/comics/)

A comic tracker: anticipated Marvel and DC comics and a personal list of comics to want, pre-order or own.

- `index.html`, `styles.css`: the page and its look.
- `data.js`: the anticipated comics, with price, link and rating. This is the only file to edit when prices or releases change. Update `CHECKED` at the same time.
- `covers.js`: where each real cover image comes from. The images load from the shops and are not stored here.
- `app.js`: the lists, totals and saving.

- `config.js`: Supabase URL and anon key (same project and sign-in as the Library, the Recipe Box and the Study).
- `comics-setup.sql`: run once in Supabase (SQL Editor, New query, paste, Run). Creates `comic_list`, private to each account.

It is plain HTML, CSS and JavaScript with no build step. Anyone can browse, but a list needs an account, starts empty and is only visible to that account. "Back up or move my list" on the My list page copies a list between accounts.

An account can also hold a run: a private checklist of whole series, shown in its own tab to that account only. Here it is only stored locked, in `run.txt`. The key is saved in that account. `tools/run.mjs` locks a new version; keep the key and the readable copy out of this repo.

Star ratings are projections, not reviews. Prices exclude shipping.

When you change a file, raise the `?v=` number on its line in `index.html` so browsers do not keep the old copy.

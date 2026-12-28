# Pull List (thatonedrawer.com/comics/)

A comic tracker: anticipated Marvel and DC comics, the dates to order them by, a comic search, and a personal list of comics to want, watch, pre-order or own.

- `index.html`, `styles.css`: the page and its look.
- `data.js`: the anticipated comics, with price, link and rating. This is the only file to edit when prices or releases change. Update `CHECKED` at the same time. A price on a shop page does not mean the comic can be ordered: the note above `NEW` says how to check.
- `ahead.js`: everything else announced for the next 12 months, with how firm each date is. The note at the top says what each label means.
- `covers.js`: where each real cover image comes from. The images load from the shops and are not stored here.
- `app.js`: the pages, lists, totals, search and saving. Collected books come from Open Library. Single issues come from Comic Vine and need a free key, which each person saves to their own account. Never put a key in this repo.

- `config.js`: Supabase URL and anon key (same project and sign-in as the Library, the Recipe Box and the Study).
- `comics-setup.sql`: run once in Supabase (SQL Editor, New query, paste, Run). Creates `comic_list`, private to each account.

It is plain HTML, CSS and JavaScript with no build step. Anyone can browse, but a list needs an account, starts empty and is only visible to that account. "Back up or move my list" on the My list page copies a list between accounts.

Star ratings are projections, not reviews. Prices exclude shipping.

When you change a file, raise the `?v=` number on its line in `index.html` so browsers do not keep the old copy.

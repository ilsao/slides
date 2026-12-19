# Not All Equal Tensors Are Equal

Conference talk for the Mirage paper. 18 slides plus 2 backup, about 17 minutes. Script: [SPEAKER_NOTES.md](SPEAKER_NOTES.md).

- Present: `npm run dev`, then open `http://localhost:5173/Not-All-Equal-Tensors-Are-Equal`.
- All slides: `/decks/Not-All-Equal-Tensors-Are-Equal/review.html` (`?steps` for every build, `?slide=<id>&step=<n>` for one). Print it for a PDF at 1600×900 with no margins.

## Style

- Black on white, IBM Plex Sans.
- One blue, used only on the value or row a slide is about.
- No section labels, cards, badges, callout bars or footer text. Just a page number.
- Short titles, few words; the script carries the explanation.
- Figures 1–3 of the paper are redrawn. Tables are booktabs.
- Three slides have builds. The last content slide stays up for questions.

Numbers come from `mirage.tex` and `tables/*.tex` (snapshot of 2026-12-19). The "about 5%" gradient cost in the script is gradient worker time over total full-run worker time (5.2% on 2.7.1, 4.8% on 2.15.0).

# Itswebly homepage

Serve this folder with a local HTTP server. The JavaScript is loaded as browser modules.

1. Extract this ZIP and open a terminal in the `itswebly-homepage` folder.
2. Run `python -m http.server 8000` (`python3` on macOS or Linux, or `py` on Windows if needed).
3. Open http://localhost:8000/ in a browser.

`index.html` contains the homepage markup. `styles.css` and `fonts.css` contain the published styling and font definitions. `js/` contains the compiled Framer runtime and animation modules. `assets/` contains the homepage fonts and artwork.

The header’s Home, About, Work, and Services links and the footer’s Explore links jump to sections of the homepage. The header’s Contact link opens `/contact/`. Individual project links open the reference site.

The contact form opens an email draft addressed to Itswebly with the entered project details.

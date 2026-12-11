# LSN: Learn Something New

A small, static cyber security news site. The News tab lists the week's most important exploited CVEs and zero-days. The Learn tab explains how each new bug works, in plain language. Read and unread marks are kept in the visitor's browser.

It is one file, `index.html`, with no build step, so it can be served by GitHub Pages straight from the main branch.

Pictures are the header images from each story's source articles, which are linked on every story. Where one can't load, a drawing shows instead.

It installs as an app on Android: open the site in Chrome, open the menu and choose Install app (or Add to home screen). `manifest.webmanifest` describes the app and `sw.js` keeps a copy for offline use, always fetching the newest page first when online.

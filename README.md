# Med45Hub

A rebuild of med45hub.replit.app, made from two screen recordings because the original source and data were lost.

React 18, Vite and Tailwind. There is no server: progress, notes, private cards and uploaded PDFs are stored in the visitor's own browser. "Admin view" only shows the editing tools in that browser. It is not access control.

    npm install
    npm run dev
    npm run build

`src/fonts/` needs the Thmanyah files `sans-400`, `sans-500`, `sans-700`, `serif-700`, `text-400` and `text-700` in `.woff2`. They are not in the repository because the licence doesn't allow sharing them as files. The build places them inside the compiled CSS.

Content that the recordings did not show is marked `missing` in `src/data.js`. It can be filled in from Admin view.

Live site: https://a9eelalsubhi.github.io/med45hub/ (compiled build, on the `gh-pages` branch).

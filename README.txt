ONI'S SMART START WEBSITE

Early learning in English and phonics, maths and reading for ages 2 to 8.
Live site: https://onissmartstart.github.io/ONI-S-SMART-START-/
Contact: onissmartstart@gmail.com

HOW IT IS BUILT
- Plain HTML, CSS and JavaScript on GitHub Pages. There is no build step.
- A small Cloudflare server (the cloudflare folder) and its database handle parent logins, children's profiles, saved progress, bookings and paid lessons.
- Parents log in with their email address and a password. The password is scrambled on their own device, so the server never sees it.
- Parents pay by bank transfer. The owner confirms each payment in the owner dashboard.

FREE ACTIVITIES
- 350 activities: English, maths and reading, for ages 2-3, 3-4, 4-5, 5-6, 6-7 and 7-8.
- They live in library-data.js, library-extra-data.js, reading-passages.js, challenge-quality-data.js and library-band-additions.js.
- Add new questions at the END of a list. A child's saved progress uses each question's position, so moving or removing one mixes up their record.
- After changing questions, run:  node tools/check-questions.mjs  and then  node tools/make-sitemap.mjs

PAID ACTIVITIES
- They are stored in the Cloudflare database (the packs table), never in this public repository.

MAIN FILES
- site-shell.css: header, footer, buttons, forms and the bank transfer card. styles.css: home, Plus and pricing pages.
- smart-start-core.js: connects every page to the server. tools/set-server.mjs changes the server's address on every page. payment-details.js: the "how to pay" steps.
- Every page has a security policy at the top. It only allows this site's own scripts, so inline scripts, inline styles and outside widgets will not run.
- After changing a CSS or JS file, update the ?v= number on the pages that use it, so visitors get the new version.

SETTING UP THE SERVER
- cloudflare/SETUP.md: login, emails, the account number, backups and changing paid lessons

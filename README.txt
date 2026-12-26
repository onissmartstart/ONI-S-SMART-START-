ONI'S SMART START WEBSITE

CURRENT WEBSITE FILES
- index.html: homepage, learning areas and parent information
- styles.css: responsive layout and brand styling
- script.js: age-based English, Maths and Reading activities

CURRENT LEARNING FEATURES
- Age groups: 2–3, 4–5, 5–6 and 7–8 years
- Maths practice includes counting, number recognition, comparing quantities, addition, subtraction, number bonds, place value, shapes, patterns, money, time, multiplication, division, fractions, word problems and perimeter.
- English and phonics practice includes letter sounds, digraphs, rhyming, sentence building, adjectives, punctuation and verbs.
- Reading practice includes simple comprehension, vocabulary, sequencing and inference.
- Practice stars currently count only during the open website visit. They are not saved to an account yet.

NEXT DEVELOPMENT STAGE
Parent and child accounts:
- A parent creates and manages the account.
- A parent can add more than one child profile.
- Each child profile has an age/learning level and its own progress.
- Children use age-appropriate activities.
- Parents can view completed activities, strengths and areas to practise.
- Teacher/admin access should be separate from parent access.

Payments and premium learning:
- Free activities remain available.
- Premium lessons or learning packs can be purchased by parents.
- Access is granted only after the payment is verified by the server.
- Payment records and access status are stored securely.

IMPORTANT SECURITY NOTES
Real accounts and payments are not connected yet. Do not collect children's personal information or payment details on this front-end version.
Recommended setup: Supabase Auth and database with Row Level Security for parent accounts and child profiles; Paystack for NGN payments. Paystack transactions must be initialized and verified on a secure backend. Never put a Paystack secret key or a Supabase service-role key in website JavaScript or GitHub.
The next step is to create the Supabase project and Paystack account, then connect their safe public configuration and server-side secrets.

Contact: onissmartstart@gmail.com


SPECIALISED LEARNING PAGES
- english.html: English and phonics library
- maths.html: Maths activity library
- reading.html: Reading and comprehension library
- library-data.js: age-banded activity bank
- library.js and library.css: shared activity browser and practice interface
- pricing.html: free, premium and guided-learning plan descriptions
- account.html: parent registration and login interface
- dashboard.html: parent dashboard and child profile management (requires Supabase setup)
- payment-return.html: secure payment verification return page (requires Supabase and Paystack setup)

ACCOUNT AND PAYMENT STARTER
- supabase/schema.sql: parent, child, progress, membership and payment tables with row-level security
- supabase/functions: server-side Paystack checkout and payment verification
- supabase/SETUP.md: setup instructions

IMPORTANT: Prices are intentionally not set. Configure PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO and PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO as Supabase Edge Function secrets only after deciding the actual prices. Do not launch checkout until the callback URL, Paystack webhook verification, renewal/cancellation handling, privacy terms and live tests are complete. Parent dashboard currently supports child profile creation; saved activity progress and a full payment checkout UI still need to be connected.


PRIVATE TUTORING AND PERSONAL LEARNING
- booking.html and booking.js: parent-only private tutoring request form with preferred dates, time windows, subject, online/home lesson type and frequency. Requests remain pending until Ms. Oni confirms; this is not a live availability calendar yet.
- tutoring_bookings table: stores requests with parent/child ownership policies.
- Child dashboard supports an individual learning focus and weekly activity goal for each child. Activities opened from a child's dashboard save completions to that child's activity history when Supabase is connected.
- All 75 current starter activities remain free across all three departments and four age bands. Premium is intended to add expanded packs, personalised worksheets, saved family reports, audio practice, certificates, group workshops and parent guidance, not to remove the free starter library.

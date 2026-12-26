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

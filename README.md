# ApplyMate

Paste a job listing and your profile. ApplyMate reads the requirements, tells you which ones you
actually meet, which you do not, and writes the application email.

Built for the Edvinci AI Hackathon 2026, Open Innovation track.

## How it was built, and why it runs anywhere

No framework, no build step, no Flutter, no Android or iOS toolchain. The whole app is one HTML file
with plain JavaScript, so any machine that has a browser can run it, a low-end laptop included. The
only server-side piece is one Cloudflare Worker, free to create, which keeps the Gemini API key out
of the browser. Nothing to install, no SDK, no emulator, no package manager.

That was the point: the hard part of an app like this is the checking, not the tooling, so the
tooling was kept to the two things every machine already has, a browser and a URL.

## The problem

Applying for internships means reading dozens of listings that mostly do not fit, and rewriting the
same email each time. The hard part is not the sending, it is working out honestly whether the role
is worth your time.

## What it does

- Paste a listing and your profile
- Get a match score out of 100
- See the requirements you meet, each one backed by the exact phrase from your profile that supports it
- See the requirements you do not meet
- Get an application email written from your profile, ready to copy
- Every analysis is saved in a sidebar with its score
- Update your skills, hit Recheck, and it re-runs every saved listing and tells you which jobs you have just become ready for

## How AI is used

Two passes, not one prompt:

1. **Read**: the listing and profile go to Gemini, which returns a score, the requirements met and
   missing, and the email, as strict JSON against a response schema.
2. **Verify**: every "you meet this" claim is sent back with the profile, and the model must copy the
   exact phrase that supports it. Claims with no supporting phrase are deleted before the user sees them.

The point of the second pass is that a single model call will happily flatter you. This one has to
show its evidence.

Why not just paste the listing into a chat window? Because a chat answers once and forgets, and it is built to be agreeable. ApplyMate keeps every analysis it has run, so when your profile improves it re-runs the old listings and tells you which ones you have just become eligible for. That list of jobs you have newly become ready for is the thing a single chat cannot give you.

## Stack

- One HTML file with vanilla JavaScript, no build step, no framework
- Cloudflare Workers as the server-side proxy, so the Gemini API key never reaches the browser
- Google Gemini API for the model calls
- localStorage for the saved analyses

## Run it

1. Create a free Gemini key at https://aistudio.google.com/apikey
2. Create a free Cloudflare Worker, paste `worker-app.js`, put your key on line 3, Deploy
3. Open the Worker's URL. That URL is the app, so there is nothing to install

## What the demo video shows

1. Paste a job listing and your profile
2. Click Analyse
3. First pass: read the listing
4. Second pass: every claim must quote your profile
5. Score, gaps and the application email

## Tools and AI disclosure

- Google Gemini API for all model calls
- Cloudflare Workers for the proxy
- The code and CSS were written by an AI coding assistant, Instinct, working from my
  instructions and design decisions. I chose the idea, the two-pass verification design and what
  the app should do, reviewed the code, deployed it and tested it on real listings. The demo video
  was recorded from the live app by the same assistant, and the README was written the same way.
- The Gemini API key lives only in the Cloudflare Worker, never in this repo

# ApplyMate

Paste a job listing and your profile. ApplyMate reads the requirements, tells you which ones you
actually meet, which you do not, and writes the application email.

Built for the Edvinci AI Hackathon 2026, Open Innovation track.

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

## Stack

- One HTML file with vanilla JavaScript, no build step, no framework
- Cloudflare Workers as the server-side proxy, so the Gemini API key never reaches the browser
- Google Gemini API for the model calls
- localStorage for the saved analyses

## Run it

1. Create a free Gemini key at https://aistudio.google.com/apikey
2. Create a free Cloudflare Worker, paste `worker.js`, put your key on line 2, Deploy
3. Open `index.html` and paste the worker URL into the Proxy URL row, click Save

## Tools and AI disclosure

- Google Gemini API for all model calls
- Cloudflare Workers for the proxy
- Claude (Anthropic) was used as an AI coding assistant for parts of the code and the CSS

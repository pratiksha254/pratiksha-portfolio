# Pratiksha Bhagat — Portfolio

Plain HTML + CSS + vanilla JS. No build step.

## Run locally
    cd pratiksha-portfolio
    python3 -m http.server 8000      # then open http://localhost:8000
(Opening index.html directly also works; a local server is just more reliable.)

## Structure
    index.html            all sections (semantic HTML)
    css/styles.css        themes (CSS custom properties), layout, components
    js/config.js          EDIT ME: resume path, project screenshots, tech stack list
    js/theme.js           cinematic day/night transition
    js/hero.js            interactive character (canvas sprite engine from interactive-hero.zip)
    js/main.js            menu, scroll reveal/spy, tech stack render, mailto form
    assets/hero/          sprite.jpg + sprite.json (44 frames, idle = 23)
    assets/img/           About portrait
    assets/projects/      put project screenshots here
    assets/resume/        put your resume PDF here

## Resume
Save your PDF as `assets/resume/Pratiksha_Bhagat_Resume.pdf`, or change `RESUME_URL` in `js/config.js`.

## Project screenshots
Add an image to `assets/projects/` and set its file name in `SHOTS` in `js/config.js`.

## Update content
Projects, experience, clubs, About text and links are plain HTML in `index.html`; search for the name and edit.

## Hero character
`hero.js` maps the cursor's horizontal position (-1…1) to a frame between 0 and 43 of the sprite (23 = idle), blends adjacent frames
on the canvas and eases with a critically-damped spring. It returns to idle when the cursor leaves. Tracking is disabled on touch
devices and with prefers-reduced-motion (static idle pose). Feel is tuned in `CFG` at the top of the file.

## Day/night transition
`theme.js` uses the View Transitions API: the new theme is revealed through a feathered radial mask (`--r`, animated with WAAPI)
centred on the toggle's exact position, so night (or the pink-lavender day) spreads across the page. Browsers without View
Transitions get a glowing expanding circle instead; reduced-motion users get an instant swap. The choice is saved in localStorage.

# The Mischief Map

A party map that appears when you say *"I solemnly swear that I am up to no good"*
and disappears on *"Mischief managed"*. Plain HTML, CSS and JavaScript, hosted free on GitHub Pages.

A fan-made project for a private party. Not affiliated with the owners of Harry Potter.

## Put it online (free)

1. Upload the files:

   ```
   git add .
   git commit -m "Add the mischief map"
   git push -u origin main
   ```

2. On GitHub open the repository, then **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is at `https://mahnaz-mirhaj.github.io/mischiefmap/`

GitHub Pages is free for **public** repositories, so anyone can see the code and the guest names in it.

## Try it on your computer

```
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Voice

- Works in Chrome, Edge and Safari. Firefox users can type the spell.
- Tap the wand button once and allow the microphone.
- Needs an internet connection (the browser may send the audio to its own speech service).

## Change things

| What | Where |
| --- | --- |
| Guest names and where they walk | `rooms.js`, the `walkers` lists |
| Room titles and captions | `rooms.js`, inside `ROOMS` |
| Password and riddle | `rooms.js`, `PASSWORD` and the `riddle` line |
| Chess trial parchment | `index.html`, the `trial` section |
| Door positions and labels | `script.js`, the `DOORS` list |
| Spell words | `script.js`, `castSpell` |
| Colours | `style.css`, top of the file |

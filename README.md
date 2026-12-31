# Defense Desk Archive

The public, searchable archive of [@VLO225](https://x.com/VLO225)'s threads, charts, historical finds and interactives, live at **https://vlo225.github.io**.

## What's in it

- **Homepage**: featured (pinned) entries, topic tiles, series reading lists, then every entry, 12 at a time.
- **Search**: full text of every entry, typo tolerant, best matches first. Press `/` on any page. Filters stay in the address, so `?tag=aegis` is a shareable link.
- **Topics** at `/topics/`: each topic collects every entry carrying any of its tags. Edit them in `_data/topics.yml`.
- **A page for every entry**, numbered TH (threads), CH (charts), HX (historical) or IX (interactives), with a large preview card when posted on X.
- **Threads** shown post by post; **charts and photos** open in a lightbox.
- **Series**: entries with the same series name link to each other and get a side panel.
- **Timeline** of key dates and historical finds.
- **RSS feed** at `/feed.xml`, sitemap, visit counter (GoatCounter), dark mode.

## How it publishes

Every change to `main` (including saves from Pages CMS) runs `.github/workflows/pages.yml`, which makes the share cards, builds the site with Jekyll, builds the search index with Pagefind and publishes to GitHub Pages (*Settings → Pages → Source: GitHub Actions*). If a change doesn't show up, open the *Actions* tab and press *Run workflow*.

## Adding entries

### The easy way: Pages CMS (a form in your browser)
Go to **https://app.pagescms.org**, sign in with GitHub and pick your repo. You'll see *Archive entries* with a form: title, type, date, cover image upload, tags, sources and text. Save, and the site rebuilds in about a minute.

### By hand
Add a file to `_entries/` named like `2026-11-24-my-thread-title.md`:

```markdown
---
title: "Why 155mm output still lags demand"
type: thread            # thread | chart | historical | interactive
date: 2026-11-24
link: https://x.com/yourhandle/status/123
image: /media/155-output.png     # upload images to the media/ folder
tags: [industrial-base, missiles]   # pick from the existing tags where possible
series: "Shell production"       # optional
sources:
  - "Report name, publisher, date — https://link"
---
First post. Line breaks are kept as you type them.

![](/media/my-photo.jpg)

---

**Section title**

Second post. A line with three dashes separates posts.
```

Historical finds also take `year: 1944` (for the timeline) and `era: "Second World War"`.

The [Designs that never were](https://vlo225.github.io/never-built/) page is a hand-kept list in `_data/never_built.yml`: add a line there when you file a new cancelled or unbuilt design.

## Key dates and the Timeline

Give any entry a `milestones` list and its dates appear in a "Key dates" box on the entry and on the
Timeline page (grouped by decade, each linking back to the entry):

```yaml
milestones:
  - date: "1991-09"        # "1991", "1991-09" or "1991-09-27", in quotes
    text: "AMRAAM reaches IOC on the USAF F-15"
  - date: "2031"
    text: "GPI planned service entry"
    planned: true
```

In Pages CMS this is the **Key dates** field. Historical finds with a `year` also appear on the Timeline.

## Interactives (3D / explorable pages)

Put the interactive's HTML file at `interactives/<name>/index.html`, then add an entry with
`type: interactive`, `embed: /interactives/<name>/` and a screenshot as `image`.
The entry page shows the screenshot with a **Launch interactive** button, so the 3D scene only loads
(and only captures the mouse) when a reader asks for it. There's also an **Open full screen** link.

The frigates page is uploaded as a folder. Copy it over `interactives/frigates`, then run
`python3 -I tools/stamp_after_nfr90.py interactives/frigates` and `add_handle.py`. (If it ever comes as one big file again,
use `python3 -I tools/split_frigates.py <file.html> interactives/frigates` instead of the stamping step.)

Air defence, up close is uploaded as a folder too. Copy it over `interactives/air-defence-up-close`, keep `preview.jpg`, then run
`python3 -I tools/stamp_folder.py interactives/air-defence-up-close` and `python3 -I tools/add_handle.py` on its `index.html`.
Also run `python3 -I tools/fix_cargo_doors.py` on it, so the aircraft's upper cargo doors open up into the tail, not down over the ramp.
Then run `python3 -I tools/add_display_missiles.py` on it. It puts a missile on stands beside launchers that have none (shapes in `tools/display_missiles.js`); skip it if a newer upload has its own.
(On the range map the handle also needs the two `#mark` lines after the tool's own styles; copy them from the live page.)

The After NFR-90 page is uploaded as a folder. Copy it over `interactives/after-nfr90`, then run
`python3 -I tools/stamp_after_nfr90.py interactives/after-nfr90` so visitors never get a mix of old and new files.
The Spruance family page (`interactives/spruance-family`) works the same way, and its app.js already spins only the
Phalanx barrels, so skip `fix_spinning_guns.py` for it.

For the French and Italian Navy pages, first run `python3 -I tools/fix_navy_scenes.py interactives/<name>`. It adds the torpedo doors,
the folding landing gear and the missile defence camera (shared parts in `tools/navy_parts.js`). Then run the page's own tool below.

The French Navy page is uploaded as a folder too. Copy it over `interactives/french-navy`, then run only
`python3 -I tools/fix_french_navy.py interactives/french-navy`. It adds the handle, version stamps, article links and a few fact fixes.

The Italian Navy page works the same way: copy the folder over `interactives/italian-navy` (keep `extras.js`, `inside.js`, `geo` and `inside`), then run only
`python3 -I tools/fix_italian_navy.py interactives/italian-navy`. The scripts must load in this order: app, weapons, ops, extras, inside.
The inside models come from `tools/french-navy-models/italy.mjs`.

Since December 2026 the uploads spin only the Phalanx barrels themselves. If an update brings back the rolling Phalanx, run `python3 -I tools/fix_spinning_guns.py` on its `index.html`
(or `app.js` for After NFR-90, after the stamping step). It makes fast guns spin only their barrels.

Pages with a family tree (After NFR-90, Spruance) also need `python3 -I tools/fix_tree_jump.py interactives/<name>/index.html`,
so the ship buttons stay still when pointed at.

After updating a ship page, run `python3 -I tools/add_handle.py interactives/<name>/index.html` last. It keeps
@VLO225 on screen in every view, so screenshots and recordings carry it.

## Video mode

Every 3D page except Golden Dome opens as a clip maker with `?video=1`, for example `/interactives/italian-navy/?video=1#ship=ddx`. The normal
page is unchanged: one line in its head loads `interactives/video/` only when `?video=1` is there. `video.js` is the panel, the camera moves and
the recorder, `agent.js` runs inside the page and takes over its clock and camera, `mp4-muxer.js` (MIT) writes the MP4.

- Link settings: `move` (orbit, flyby, push, rise, hold, page), `len`, `turn`, `dir`, `ease`, `size` (1080, 2160, 360), `fps`, `labels`, `captions`,
  `mark`, `fire` + `at` + `follow` (navy pages), `do` (page buttons pressed before or during the shot), `view` (start camera), `ui=0` (no panel).
- Scripts: `await video.whenReady`, `video.ready`, `video.duration`, `await video.seek(seconds)`, `await video.fire(key)`, `video.scenes()`.
- After a change in that folder, or a new version of a page, run `python3 tools/add_video_mode.py interactives/<page>`.

## Housekeeping

- **Tags**: Pages CMS offers the existing tags as a dropdown. Reuse them where you can; a new tag only joins a topic once it's added to `_data/topics.yml`.
- **Pinned** entries appear in the homepage's Featured strip (up to three).
- File numbers are assigned by date order within each type. To fix one permanently, add `number: 12` to that entry.
- Unbuilt proposals: add `status: proposal` to show the "Unbuilt proposal" label.
- Images: PNG or JPG around 1200×675 make the best X preview cards.

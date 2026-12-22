# Carpet Studios website

The static site for Carpet Studios and its first game, Junk Flight. It is plain HTML, one stylesheet and one small script, with no framework, no build step, and no third-party requests.

```
index.html            Home: Junk Flight first screen with three phones, four worlds
privacy/index.html    Privacy policy (Junk Flight, its ads, and this site)
support/index.html    Contact and FAQ
app-ads.txt           AdMob seller line for Junk Flight (must stay at the site root)
404.html              Not-found page (GitHub Pages serves it automatically)
assets/css/site.css   The only stylesheet
assets/js/fan.js      The front page's phones, turning like a hand of cards
assets/brand/         Studio logo (stacked) and header lockup (SVG)
assets/icons/         Favicons (SVG + PNG) and Apple touch icon
assets/img/           Key art, screenshots, world stickers, app icon (WebP), share image (JPEG)
favicon.ico           Fallback favicon for custom-domain root
.nojekyll             Tells GitHub Pages to serve files as-is
```

## Preview locally

From the repo root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Use a local server rather than opening the files directly: the folder links (`privacy/`, `support/`) and the Content Security Policy expect to run over HTTP.

## Contact and beta links

The contact email (`carpetstudioshq@gmail.com`) and the TestFlight link (`https://testflight.apple.com/join/bAjfNBZ2`) appear on several pages. To change one, replace it everywhere:

```sh
grep -rln 'carpetstudioshq@gmail.com' --include='*.html' .
```

## Share image

The `og:url`, `og:image`, and `twitter:image` tags use full `https://carpetstudios.github.io/...` URLs, because some services, Facebook in particular, ignore relative ones. If you move to a custom domain, update them:

```sh
grep -rn 'carpetstudios.github.io' --include='*.html' .
```

## Deploy on GitHub Pages

The site is published from the `carpetstudios` GitHub organization, so it lives at the root of `https://carpetstudios.github.io/`.

1. Create the organization at <https://github.com/account/organizations/new> (the Free plan is enough) and name it `carpetstudios`.
2. In that organization, create an empty public repo named exactly `carpetstudios.github.io`. That name is what makes GitHub serve it at the organization's root.
3. Push this repo to it:

   ```sh
   git remote add origin https://github.com/carpetstudios/carpetstudios.github.io.git
   git push -u origin main
   ```

4. In the repo, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
5. The site appears at `https://carpetstudios.github.io/` within a minute or two.

The main pages use relative paths and work at any URL. `404.html` uses root paths (`/assets/...`) because GitHub serves it at any missing URL, at any depth, so it needs the site at a domain root: the organization site or a custom domain, not a `user.github.io/repo/` project path. To add a custom domain later, enter it under **Settings → Pages → Custom domain**, set the DNS records GitHub shows, and turn on **Enforce HTTPS**.

## Notes

- **No third-party requests.** Every page sets a Content Security Policy that only allows its own images, stylesheet and, on the front page, script, so an accidental external font, script, or embed will be blocked. That matches the privacy policy.
- **One script.** Only the front page runs any (`assets/js/fan.js`); the other pages' CSP forbids it. It turns the three phones every few seconds until the visitor taps, drags or uses the labels, and rests off screen, in a hidden tab and under the mouse. With Reduce Motion the phones turn only when tapped, without moving. Without the script they stay in the fan from `site.css`, so keep the resting poses in the two files the same.
- **Look.** Every page uses Junk Flight's look, from the game's design pages (`junk-flight/docs/designs/site.md` and `look.md`): a sky gradient, toy buttons that press in, cream cards, navy `#16356A` text and ocean blue `#2F86F6` as the accent. Each world card uses that world's colors. On the front page the sky passes from morning to a stormy night as you scroll, with CSS scroll timelines and no script; with Reduce Motion, or in browsers without scroll timelines, it is a still gradient.
- **Studio colors.** The header and footer use the logo colors: slate `#0F172A` background, and slate `#E2E8F0` and `#94A3B8` text. The logos are drawn for that dark background, so don't put them on light colors. Hovered and current links there use a lighter blue, `#60A5FA`, because the logo's blue `#2563EB` is below WCAG AA contrast on slate.
- **World stickers.** `assets/img/sticker-*.webp` are the game's own title stickers, exported to `junk-flight/Builds/Site/sticker-*.png` and converted at 800 px wide: `cwebp -q 82 -alpha_q 90 -m 6 -resize 800 0 in.png -o out.webp`.
- **No secrets.** The site needs no keys or credentials. Keep it that way.

# Nasze Bieszczady

A phone-friendly preview of the carved oak sign. **Slab** opens on the approved design; **Lodge** shows it hanging at the entrance. Drag to orbit, pinch to zoom, or move two fingers together to pan. Tap a camera preset to reset the framing.

## Publish to GitHub Pages

Commit the changes and push `main`. In the repository's **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select **main** and **/docs**, and save. Once deployment finishes, share <https://kmarcisz.github.io/nasze-bieszczady/>. To open the lodge first, append `?view=lodge`.

The site is static: no build step, CDN or API key. Only `docs/` is served by Pages. The original slab photo and editable SVG remain in the repository, outside the site. Previous finish studies are in Git history.

## Preview locally

Run `python3 -m http.server 8000 --directory docs` from the repository root, then open <http://localhost:8000/>. The viewers use local JavaScript modules and need HTTP rather than a `file://` URL. A still image is shown if 3D is unavailable.

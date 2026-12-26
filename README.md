# Tabletop Thunder

A 3D war strategy game for the phone. One player against computer generals, or two to four players passing one phone.

**Play:** https://anujmistry1985.github.io/tabletop-thunder/

On iPhone, open the link in Safari, tap Share, then **Add to Home Screen**. It then runs full screen and works offline.

## Rebuilding

The site is plain static files. The page is built from the parts in `src/`:

```
python3 src/build_site.py
```

This rewrites `index.html`, `sw.js` and `manifest.webmanifest`. Run it after any change in `src/` or `web/`, then commit the result.

## Credits

Built with [three.js](https://threejs.org) (MIT) and the fonts Alfa Slab One and Barlow Semi Condensed (SIL Open Font License). Licence texts are in `licenses/`.

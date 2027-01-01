# Product previews for Digital Design Supply

Every new product and bundle should show multiple views **in the first image**. Use the 82″ Carved Mango Wood Media Console as the layout reference. Keep the existing approved-model review step. Use actual renders of the SketchUp geometry, including a three-quarter view, a close-up and three clearly different labeled views. Choose the last three to show the features a designer would want to see, such as front, side and open storage. For bundles, show all included pieces. Check that the image itself and its alt text match.

## Building a preview

Create a working JSON file alongside the five renders. Keep source files, private links and customer downloads outside the repository.

```json
{
  "id": "wave-front-walnut-credenza-71",
  "name": "71″ Wave Front Walnut Credenza",
  "category": "Furniture",
  "room": "Dining",
  "dimensions": "70⅞″ W × 18″ D × 30″ H",
  "material": "Clear-lacquered walnut",
  "hero": "hero.png",
  "detail": "detail.png",
  "views": [
    {"label": "Front", "file": "front.png"},
    {"label": "Right side", "file": "side.png"},
    {"label": "Door and drawer open", "file": "open.png"}
  ]
}
```

Run `node backend/build-product-previews.cjs /path/to/config.json` from the repository. The offline builder uses Node, ImageMagick 7, Inkscape and Inter. An optional second argument sets an output directory for pre-approval review. Use PNG, JPG or WebP sources. Frame the detail for a tall crop. All other views fit inside their frames.

Once approved, include the generated reference JPG, four WebP sizes, social JPG and `backend/preview-specs/<id>.json` in the listing commit. Use `/preview/<id>-reference.jpg` as the primary image with the usual public preview registration in `SOFA_ART`. Keep CAD and other preview sheets available separately. Set any collection cover crop to fit the actual main view. Leave `backend/legacy-preview-ids.json` unchanged. Rebuild the whole set when updating any view.

Run `npm test` and `node backend/check-openings.cjs`. Inspect the product card, enlarged view and product page on mobile and desktop. Check that the public previews load after deployment. A missing, repeated or outdated view fails the release check and keeps an incomplete new listing off the storefront.

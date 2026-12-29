/* Motion Forge composer: every core component, in reference order. MIT. */
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(
      require("./components/arcade.js"),
      require("./components/titles.js"),
      require("./components/atmosphere.js"),
      require("./components/product.js"),
      require("./components/finale.js"),
    );
  else {
    const parts = (root.MotionParts = root.MotionParts || {});
    parts["composer/components"] = factory(
      parts["composer/components/arcade"],
      parts["composer/components/titles"],
      parts["composer/components/atmosphere"],
      parts["composer/components/product"],
      parts["composer/components/finale"],
    );
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function ({ ARCADE }, { TITLES }, { ATMOSPHERE }, { PRODUCT }, { FINALE }) {
  const COMPONENTS = { ...ARCADE, ...TITLES, ...ATMOSPHERE, ...PRODUCT, ...FINALE };

  return { COMPONENTS };
});

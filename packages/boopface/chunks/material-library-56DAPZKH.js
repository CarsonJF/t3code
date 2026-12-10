import "./chunk-ZA47FP7C.js";

// src/skins/material-data.js
var MATERIALS = {
  "blackglaze": { "rim": "#dce5ee", "antenna": ["#d9e3ed", "#4a596a", "#101923"], "pattern": "blackglaze", "simpleLayers": true, "darkColor": "#090d14", "raisedEyes": true, "eyeShadow": "#090d14" },
  "blueglaze": { "rim": "#b5daef", "antenna": ["#e9faff", "#58abe9", "#2b52b3"], "pattern": "blueglaze", "simpleLayers": true, "darkColor": "#253bb9", "raisedEyes": true },
  "jadeglaze": { "rim": "#ddfff0", "antenna": ["#effff6", "#50c99f", "#126b57"], "pattern": "jadeglaze", "simpleLayers": true, "darkColor": "#086953", "raisedEyes": true, "eyeShadow": "#086953" },
  "berryglaze": { "rim": "#fff0f7", "antenna": ["#fff1f8", "#ed8cba", "#a53169"], "pattern": "berryglaze", "simpleLayers": true, "darkColor": "#9e285f", "raisedEyes": true, "eyeShadow": "#9e285f" },
  "amberglaze": { "rim": "#fff3dc", "antenna": ["#fff7dc", "#f2b85e", "#ad5e27"], "pattern": "amberglaze", "simpleLayers": true, "darkColor": "#ae531b", "raisedEyes": true, "eyeShadow": "#ae531b" },
  "irisglaze": { "rim": "#f4edff", "antenna": ["#f7efff", "#b18bed", "#6440ac"], "pattern": "irisglaze", "simpleLayers": true, "darkColor": "#5831a8", "raisedEyes": true, "eyeShadow": "#5831a8" },
  "iceglaze": { "rim": "#d8e5f3", "antenna": ["#ffffff", "#c3dbef", "#7d9fc2"], "pattern": "iceglaze", "simpleLayers": true, "darkColor": "#94afd0", "raisedEyes": true },
  "mintice": { "rim": "#f5fff9", "antenna": ["#ffffff", "#c4e6d7", "#7fae9c"], "pattern": "mintice", "simpleLayers": true, "darkColor": "#8bbcae", "raisedEyes": true, "eyeShadow": "#8bbcae" },
  "blushice": { "rim": "#fff8fc", "antenna": ["#ffffff", "#e8c9d9", "#b28b9f"], "pattern": "blushice", "simpleLayers": true, "darkColor": "#c093ab", "raisedEyes": true, "eyeShadow": "#c093ab" },
  "champagneice": { "rim": "#fffaf0", "antenna": ["#ffffff", "#e7d8b9", "#b4a078"], "pattern": "champagneice", "simpleLayers": true, "darkColor": "#c2ac81", "raisedEyes": true, "eyeShadow": "#c2ac81" },
  "lavenderice": { "rim": "#fbf8ff", "antenna": ["#ffffff", "#d8ceeb", "#9f91bd"], "pattern": "lavenderice", "simpleLayers": true, "darkColor": "#a89ac9", "raisedEyes": true, "eyeShadow": "#a89ac9" },
  "whiteice": { "rim": "#ffffff", "antenna": ["#ffffff", "#e7f2f7", "#abbfc9"], "pattern": "whiteice", "simpleLayers": true, "darkColor": "#c0cdd6", "raisedEyes": true, "eyeShadow": "#c0cdd6" },
  "clearwhite": { "base": ["#ffffff", "#eff5f7", "#d8e4ea", "#b3c5d0"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.1, "shade": 0.18, "antenna": ["#ffffff", "#e0ebf0", "#9bb2c1"], "pattern": "clearsilver", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "clearsilver": { "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.1, "shade": 0.18, "antenna": ["#f5fbff", "#b9cbd4", "#607b8b"], "pattern": "clearsilver", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "clearweighted": { "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.1, "shade": 0.18, "antenna": ["#f5fbff", "#b9cbd4", "#607b8b"], "pattern": "clearweighted", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "clearhard": { "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.035, "shade": 0.18, "antenna": ["#f5fbff", "#b9cbd4", "#607b8b"], "pattern": "clearhard", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "clearsmoke": { "base": ["#dce5e9", "#abbac3", "#778e9d", "#485f70"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.1, "shade": 0.18, "antenna": ["#e8f2f8", "#9ab1c0", "#4e697c"], "pattern": "clearsilver", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "clearink": { "base": ["#bacbd6", "#7e97a8", "#4b687e", "#2a4257"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.1, "shade": 0.18, "antenna": ["#cedfe9", "#7895aa", "#314f65"], "pattern": "clearsilver", "translucent": true, "glassTint": "#e4f0f7", "glassRim": "#edf7ff" },
  "golddrop": { "base": ["#fcfbf6", "#f0e4c5", "#dcc37d", "#c69f35"], "eye": "#594818", "rim": "#f8f2e3", "shine": 0.12, "shade": 0.26, "antenna": ["#fefefc", "#e7d5a3", "#b3902f"], "pattern": "silverdrop" },
  "deepmetalgold": { "base": ["#f6e1b8", "#d4a446", "#a57009", "#704a00"], "eye": "#f2f7fa", "rim": "#efd093", "shine": 0.1, "shade": 0.29, "antenna": ["#fbefd7", "#cd9b3a", "#7b5100"], "pattern": "silverdrop" },
  "deepmetalrose": { "base": ["#fcdcd9", "#e19991", "#b3645b", "#833f38"], "eye": "#f2f7fa", "rim": "#f7c8c3", "shine": 0.1, "shade": 0.29, "antenna": ["#feecea", "#db9087", "#8d463e"], "pattern": "silverdrop" },
  "copperdeep": { "base": ["#f0ded4", "#d29c7e", "#ac663d", "#734428"], "eye": "#faf5f2", "rim": "#e8ccbc", "shine": 0.1, "shade": 0.29, "antenna": ["#f7eee8", "#cd9371", "#7c492c"], "pattern": "silverdrop" },
  "deepmetalcopper": { "base": ["#ffddc9", "#ec9969", "#c0652f", "#8d4012"], "eye": "#f2f7fa", "rim": "#fec9a9", "shine": 0.1, "shade": 0.29, "antenna": ["#ffede2", "#e7905d", "#984617"], "pattern": "silverdrop" },
  "iphonecosmicorange": { "base": ["#ffdecc", "#ff9962", "#e3611c", "#ae3d01"], "eye": "#f2f7fa", "rim": "#ffcaae", "shine": 0.1, "shade": 0.29, "antenna": ["#ffede4", "#ff8e52", "#b94405"], "pattern": "silverdrop" },
  "deepmetalbronze": { "base": ["#e8e5bc", "#b5ac51", "#827a14", "#585100"], "eye": "#f2f7fa", "rim": "#dad59a", "shine": 0.1, "shade": 0.29, "antenna": ["#f3f1da", "#aca444", "#615900"], "pattern": "silverdrop" },
  "deepmetaltitanium": { "base": ["#dbe4ee", "#97aac2", "#627791", "#3d4f66"], "eye": "#f2f7fa", "rim": "#c7d3e3", "shine": 0.1, "shade": 0.29, "antenna": ["#ebf0f6", "#8ea1bb", "#44576e"], "pattern": "silverdrop" },
  "deepmetalplatinum": { "base": ["#eff0f2", "#cacdd2", "#a5aab0", "#848990"], "eye": "#43515c", "rim": "#e5e7e9", "shine": 0.1, "shade": 0.29, "antenna": ["#f6f7f8", "#c4c8cd", "#8b9097"], "pattern": "silverdrop" },
  "deepmetalchampagne": { "base": ["#f1eadc", "#cebb97", "#a78f61", "#816a3c"], "eye": "#795b36", "rim": "#e8ddc7", "shine": 0.1, "shade": 0.29, "antenna": ["#f8f4ec", "#c8b48d", "#897143"], "pattern": "silverdrop" },
  "deepmetaliceblue": { "base": ["#d4ecf8", "#86bfdc", "#4d92b6", "#2a6b8d"], "eye": "#275772", "rim": "#bddff2", "shine": 0.1, "shade": 0.29, "antenna": ["#e8f5fb", "#7bb8d7", "#307395"], "pattern": "silverdrop" },
  "iphoneultramarine": { "base": ["#dae0ff", "#8ea0ff", "#576bd6", "#34459c"], "eye": "#f2f7fa", "rim": "#c4ceff", "shine": 0.1, "shade": 0.29, "antenna": ["#ebeeff", "#8397fe", "#3a4ca8"], "pattern": "silverdrop" },
  "deepmetalviolet": { "base": ["#efd8ff", "#ce88ff", "#9e4fd5", "#6c2e98"], "eye": "#f2f7fa", "rim": "#e5c1ff", "shine": 0.1, "shade": 0.29, "antenna": ["#f6eaff", "#c97cff", "#7633a5"], "pattern": "silverdrop" },
  "iphoneburgundy": { "base": ["#fbbfd3", "#be5f7e", "#702b42", "#38131f"], "eye": "#f2f7fa", "rim": "#f09fba", "shine": 0.1, "shade": 0.29, "antenna": ["#ffdbe7", "#b25473", "#421725"], "pattern": "silverdrop" },
  "iphoneteal": { "base": ["#cdeae9", "#76bab7", "#3d8986", "#1d605e"], "eye": "#f2f7fa", "rim": "#b2dddc", "shine": 0.1, "shade": 0.29, "antenna": ["#e3f4f3", "#6bb2af", "#226865"], "pattern": "silverdrop" },
  "deepmetalforest": { "base": ["#bad4ca", "#588272", "#26453a", "#10221b"], "eye": "#f2f7fa", "rim": "#99bcaf", "shine": 0.1, "shade": 0.29, "antenna": ["#d8e8e2", "#4e7767", "#142820"], "pattern": "silverdrop" },
  "iphonenatural": { "base": ["#eceae7", "#c1bcb4", "#969085", "#716b60"], "eye": "#59534b", "rim": "#e0ddd8", "shine": 0.1, "shade": 0.29, "antenna": ["#f5f4f2", "#bab5ac", "#787268"], "pattern": "silverdrop" },
  "iphonedeepurple": { "base": ["#d7ccdc", "#86748f", "#4a3c50", "#251d28"], "eye": "#f2f7fa", "rim": "#bfb1c7", "shine": 0.1, "shade": 0.29, "antenna": ["#e9e3ed", "#7b6a84", "#2b222f"], "pattern": "silverdrop" },
  "iphonepink": { "base": ["#f8eff1", "#e5ccd1", "#cda8b0", "#b28890"], "eye": "#804d61", "rim": "#f3e6e8", "shine": 0.1, "shade": 0.29, "antenna": ["#fbf7f8", "#e1c6cc", "#b88e97"], "pattern": "silverdrop" },
  "iphonesage": { "base": ["#e8ece4", "#b8c2ac", "#8b987b", "#667357"], "eye": "#4b6041", "rim": "#dbe1d4", "shine": 0.1, "shade": 0.29, "antenna": ["#f3f5f0", "#b1bba4", "#6d7a5e"], "pattern": "silverdrop" },
  "iphonelavender": { "base": ["#eeebf6", "#c8bfdb", "#a095ba", "#7d7198"], "eye": "#61517d", "rim": "#e4dfef", "shine": 0.1, "shade": 0.29, "antenna": ["#f6f4fa", "#c2b8d6", "#84789f"], "pattern": "silverdrop" },
  "satinplatinum": { "base": ["#bcc0c4", "#7e868e", "#5b6269", "#44494e"], "eye": "#fcfaf3", "rim": "#bec2c6", "shine": 0.08, "shade": 0.32, "antenna": ["#dbdddf", "#838b93", "#50565c"], "pattern": "silverdrop" },
  "satinrose": { "base": ["#d5aca1", "#ac604d", "#774235", "#512d24"], "eye": "#fcfaf3", "rim": "#d6aea4", "shine": 0.08, "shade": 0.32, "antenna": ["#e8d2cd", "#b16552", "#64382d"], "pattern": "silverdrop" },
  "satinredcopper": { "base": ["#dba483", "#a65c30", "#6a3a1f", "#412413"], "eye": "#fcfaf3", "rim": "#dca687", "shine": 0.08, "shade": 0.32, "antenna": ["#ebcdbb", "#af6033", "#552f19"], "pattern": "silverdrop" },
  "satinbronze": { "base": ["#c6b680", "#7f6f39", "#4d4322", "#2d2714"], "eye": "#fcfaf3", "rim": "#c7b783", "shine": 0.08, "shade": 0.32, "antenna": ["#dfd6b8", "#87753c", "#3c341b"], "pattern": "silverdrop" },
  "satingunmetal": { "base": ["#7a8a9b", "#353e46", "#1a1e22", "#0c0e10"], "eye": "#fcfaf3", "rim": "#7d8d9d", "shine": 0.08, "shade": 0.32, "antenna": ["#b2bcc5", "#3a434c", "#121518"], "pattern": "silverdrop" },
  "silverbright": { "base": ["#ffffff", "#f0f3f3", "#d5dee2", "#a5b5bf"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.16, "shade": 0.17, "antenna": ["#ffffff", "#e1e9ed", "#95a8b3"], "pattern": "silverdrop" },
  "silverdrop": { "base": ["#fcfaf6", "#d5dde0", "#a3afb6", "#71818a"], "eye": "#283c49", "rim": "#e9eff2", "shine": 0.12, "shade": 0.26, "antenna": ["#fbfdff", "#bcc8ce", "#63757f"], "pattern": "silverdrop" },
  "silverdeep": { "base": ["#dce4e8", "#9baab4", "#657784", "#3d505e"], "eye": "#f2f7fa", "rim": "#c7d4dd", "shine": 0.1, "shade": 0.29, "antenna": ["#e9f1f6", "#8fa2af", "#425866"], "pattern": "silverdrop" },
  "silvergraphite": { "base": ["#aabac5", "#647987", "#3b505f", "#213440"], "eye": "#f3f8fc", "rim": "#a8bccb", "shine": 0.08, "shade": 0.32, "antenna": ["#ccdbe5", "#667f90", "#2b4252"], "pattern": "silverdrop" },
  "obsidian": { "base": ["#7b8796", "#313a47", "#101722", "#05080e"], "eye": "#f0f7ff", "rim": "#c1d5f4", "shine": 0.57, "shade": 0.68, "antenna": ["#c3cfdf", "#384452", "#080e19"] },
  "porcelain": { "base": ["#ffffff", "#f5f4ec", "#d9dad3", "#a3aaab"], "eye": "#343b3c", "rim": "#ffffff", "shine": 0.95, "shade": 0.18, "antenna": ["#ffffff", "#e7e9df", "#a6afb0"] },
  "clay": { "base": ["#e6b59a", "#d9997d", "#c58065", "#ad674e"], "eye": "#573c34", "rim": "#edc6ae", "shine": 0.12, "shade": 0.22, "antenna": ["#e8bca1", "#cb8b6f", "#a96650"], "pattern": "grain", "matte": true },
  "terrazzo": { "base": ["#fff9ed", "#f1e7d7", "#e1d3c1", "#cab9a8"], "eye": "#635146", "rim": "#fff7e8", "shine": 0.18, "shade": 0.22, "matte": true, "pattern": "terrazzo", "antenna": ["#fff5e3", "#e4ceb2", "#b5987f"] },
  "ceramicblue": { "base": ["#fffaf0", "#eee5d3", "#d5c5aa", "#b5a58b"], "eye": "#615246", "rim": "#fff9e6", "shine": 0.7, "shade": 0.25, "antenna": ["#fff9e6", "#eee5d3", "#b5a58b"], "pattern": "ceramicblue" },
  "woodmaple": { "base": ["#f7e8ca", "#e4c999", "#c9a575", "#a87d50"], "eye": "#62492d", "rim": "#f3e0b8", "shine": 0.075, "shade": 0.12, "antenna": ["#fff1d2", "#d7b585", "#997146"], "pattern": "woodmaple", "matte": true },
  "woodoak": { "base": ["#efd3a0", "#cea065", "#ad7844", "#82532e"], "eye": "#503522", "rim": "#e7c594", "shine": 0.085, "shade": 0.16, "antenna": ["#f6dfb4", "#c99b60", "#84552f"], "pattern": "woodoak", "matte": true },
  "woodwalnut": { "base": ["#b58d67", "#865b3c", "#5e3b28", "#38251c"], "eye": "#f5e7cc", "rim": "#c9a27c", "shine": 0.11, "shade": 0.2, "antenna": ["#d9b28b", "#8b6143", "#432d21"], "pattern": "woodwalnut", "matte": true },
  "woodrose": { "base": ["#cf9376", "#a65d42", "#773d2c", "#48251e"], "eye": "#f8e8d2", "rim": "#d9a48a", "shine": 0.15, "shade": 0.19, "antenna": ["#e2b39a", "#aa674b", "#582d23"], "pattern": "woodrose", "matte": true },
  "woodebony": { "base": ["#696052", "#42382d", "#2a221c", "#171411"], "eye": "#f2e7d2", "rim": "#8c7a60", "shine": 0.12, "shade": 0.23, "antenna": ["#b0a08a", "#554636", "#241c17"], "pattern": "woodebony", "matte": true },
  "cork": { "base": ["#e8cb99", "#cfad76", "#b99159", "#9c7646"], "eye": "#604831", "rim": "#efdab6", "shine": 0.1, "shade": 0.25, "antenna": ["#efdab6", "#cfad76", "#9c7646"], "pattern": "cork" },
  "basketball": { "base": ["#ffbd63", "#ed8836", "#d26320", "#93421c"], "eye": "#fff4d9", "rim": "#ffd29a", "shine": 0.16, "shade": 0.32, "antenna": ["#ffd29a", "#ed8836", "#93421c"], "pattern": "basketball", "matte": true },
  "baseball": { "base": ["#fffdf4", "#f3eee0", "#e2dccb", "#bfb7a4"], "eye": "#364e65", "rim": "#fffdf0", "shine": 0.2, "shade": 0.24, "antenna": ["#fffdf0", "#f3eee0", "#bfb7a4"], "pattern": "baseball", "matte": true },
  "aurora": { "base": ["#9aebea", "#92c9f1", "#a795eb", "#e79bc7"], "eye": "#2d3052", "rim": "#fff4fe", "shine": 0.82, "shade": 0.3, "antenna": ["#edffff", "#9ba7ec", "#7456a5"] },
  "pearl": { "base": ["#fff8eb", "#ecd8e6", "#c6ddd8", "#b5afcf"], "eye": "#615e79", "rim": "#fff6e8", "shine": 0.82, "shade": 0.25, "antenna": ["#fff6e8", "#ecd8e6", "#b5afcf"], "pattern": "pearl" },
  "hologram": { "base": ["#88e9df", "#c5b6f5", "#f6b8d0", "#f5ebad", "#9adce0"], "eye": "#393e75", "rim": "#f5ffff", "shine": 0.7, "shade": 0.25, "antenna": ["#f5ffff", "#c5b6f5", "#9adce0"], "pattern": "hologram", "linear": true },
  "ice": { "base": ["#f0ffff", "#b6e9f2", "#71b9d4", "#437baf"], "eye": "#214f7d", "rim": "#efffff", "shine": 0.8, "shade": 0.25, "antenna": ["#efffff", "#b6e9f2", "#437baf"], "pattern": "ice", "translucent": true },
  "soap": { "base": ["#f9eafa", "#bfe6ed", "#ded1f0", "#bad9e6"], "eye": "#635077", "rim": "#fff4fa", "shine": 0.92, "shade": 0.13, "antenna": ["#fff4fa", "#bfe6ed", "#bad9e6"], "pattern": "soap", "translucent": true },
  "denim": { "base": ["#558aaf", "#18517c", "#003f66", "#07233b"], "eye": "#d6e8ff", "rim": "#022b4b", "shine": 0.04, "shade": 0.22, "matte": true, "pattern": "denim", "stitched": true, "stitch": { "color": "#e4a358", "width": 6.6, "dash": "16.5 15.5", "inset": 0.82, "opacity": 1 }, "antenna": ["#ffecb8", "#7e5d30", "#503816"] },
  "leather": { "base": ["#c79665", "#ab784c", "#8f5d38", "#6a432b"], "eye": "#ffedd0", "rim": "#e8c095", "shine": 0.16, "shade": 0.25, "antenna": ["#e8c095", "#ab784c", "#6a432b"], "pattern": "leather", "stitched": true, "matte": true },
  "knit": { "base": ["#d5a4b6", "#b5809b", "#925d7c", "#70465f"], "eye": "#fff2da", "rim": "#ebc9d2", "shine": 0.06, "shade": 0.22, "antenna": ["#ebc9d2", "#b67e95", "#79435f"], "pattern": "second-knit", "matte": true },
  "lace": { "base": ["#4d526f", "#353a57", "#252b46", "#1c2138"], "eye": "#fff0d6", "rim": "#d6d5df", "shine": 0.15, "shade": 0.25, "antenna": ["#d6d5df", "#353a57", "#1c2138"], "pattern": "lace", "matte": true },
  "tartan": { "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "eye": "#fff0cb", "rim": "#ffe5df", "shine": 0.08, "shade": 0.25, "antenna": ["#ffe5df", "#ef899e", "#b34364"], "matte": true, "pattern": "tartan" },
  "argyle": { "base": ["#e4d6ef", "#bcabd5", "#9a88bc", "#776397"], "eye": "#4e4168", "rim": "#fff0fe", "shine": 0.1, "shade": 0.25, "antenna": ["#fff0fe", "#bcabd5", "#776397"], "matte": true, "pattern": "argyle" },
  "sashiko": { "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "eye": "#fff1cf", "rim": "#bccfe1", "shine": 0.1, "shade": 0.25, "antenna": ["#bccfe1", "#394f71", "#1a2a43"], "matte": true, "pattern": "sashiko" },
  "quilt": { "base": ["#ffe7db", "#f3bfb9", "#df969f", "#bd738c"], "eye": "#754e62", "rim": "#fff5e6", "shine": 0.1, "shade": 0.25, "antenna": ["#fff5e6", "#f3bfb9", "#bd738c"], "matte": true, "pattern": "quilt" },
  "corduroy": { "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "eye": "#68402e", "rim": "#ffedc2", "shine": 0.08, "shade": 0.25, "antenna": ["#ffedc2", "#f5b267", "#b5672d"], "matte": true, "pattern": "corduroy" },
  "linen": { "base": ["#fffaf0", "#eee5d3", "#d5c5aa", "#b5a58b"], "eye": "#615246", "rim": "#fff9e6", "shine": 0.05, "shade": 0.25, "antenna": ["#fff9e6", "#eee5d3", "#b5a58b"], "matte": true, "pattern": "linen" },
  "bamboo": { "base": ["#e7d49b", "#ceb574", "#b79b5b", "#937a40"], "eye": "#574f2b", "rim": "#f4e5b5", "shine": 0.13, "shade": 0.25, "antenna": ["#f4e5b5", "#ceb574", "#937a40"], "pattern": "bamboo", "matte": true },
  "candy": { "base": ["#ffd5df", "#f4a2bf", "#e782a7", "#c85d89"], "eye": "#7a3058", "rim": "#fff1f6", "shine": 0.7, "shade": 0.23, "antenna": ["#fff8fb", "#f3a0c3", "#be507f"], "pattern": "stripes" },
  "cow": { "base": ["#fffdf5", "#f4f0e6", "#deded5", "#bfc8c6"], "eye": "#373d4b", "rim": "#fff7ed", "shine": 0.62, "shade": 0.16, "pattern": "revised-cow", "antenna": ["#fbd8e3", "#e8a5bc", "#bb718f"] },
  "watermelon": { "base": ["#ffaca3", "#ea5353", "#ec4141", "#fe2a2a"], "eye": "#4d0012", "rim": "#d9edbc", "shine": 0.04, "shade": 0, "pattern": "seeds", "edgeColor": "#59970c", "antenna": ["#c6df3a", "#7eb011", "#538a24"] },
  "strawberry": { "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "eye": "#613449", "rim": "#ffe5df", "shine": 0.6, "shade": 0.25, "antenna": ["#ffe5df", "#ef899e", "#b34364"], "pattern": "strawberry" },
  "kiwi": { "base": ["#e2efb0", "#bdd574", "#94b94e", "#627f35"], "eye": "#304c29", "rim": "#edf6bf", "shine": 0.34, "shade": 0.19, "antenna": ["#edf6bf", "#a9c568", "#597538"], "pattern": "second-kiwi", "edgeColor": "#8a7845" },
  "lemon": { "base": ["#fff3ac", "#f6d657", "#eab62c", "#c58c22"], "eye": "#70501e", "rim": "#fff9cb", "shine": 0.52, "shade": 0.16, "antenna": ["#fff9cb", "#efcf61", "#b97b25"], "pattern": "second-lemon", "edgeColor": "#e6c84b" },
  "orangepeel": { "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "eye": "#68402e", "rim": "#ffedc2", "shine": 0.4, "shade": 0.25, "antenna": ["#ffedc2", "#f5b267", "#b5672d"], "pattern": "orangepeel" },
  "dragonfruit": { "base": ["#fffefa", "#f6f4ec", "#e6e4df", "#c4cccb"], "eye": "#4b3b57", "rim": "#fff9e6", "shine": 0.42, "shade": 0.15, "antenna": ["#fff9e6", "#eee5d3", "#b5a58b"], "edgeColor": "#d4588c", "pattern": "revised-dragonfruit" },
  "chocolate": { "base": ["#b38a69", "#8a6046", "#6a4334", "#493027"], "eye": "#fff0cb", "rim": "#d5b58e", "shine": 0.5, "shade": 0.25, "antenna": ["#d5b58e", "#8a6046", "#493027"], "pattern": "chocolate" },
  "waffle": { "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "eye": "#68402e", "rim": "#ffedc2", "shine": 0.18, "shade": 0.25, "antenna": ["#ffedc2", "#f5b267", "#b5672d"], "matte": true, "pattern": "waffle" },
  "cookie": { "base": ["#fff2a4", "#efcf61", "#d9a438", "#b97b25"], "eye": "#665024", "rim": "#fff9cb", "shine": 0.12, "shade": 0.25, "antenna": ["#fff9cb", "#efcf61", "#b97b25"], "matte": true, "pattern": "cookie" },
  "donut": { "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "eye": "#613449", "rim": "#ffe5df", "shine": 0.68, "shade": 0.25, "antenna": ["#ffe5df", "#ef899e", "#b34364"], "pattern": "donut" },
  "cactus": { "base": ["#d4e6a0", "#a9c568", "#7f9d47", "#597538"], "eye": "#354b30", "rim": "#edf6bf", "shine": 0.22, "shade": 0.25, "antenna": ["#edf6bf", "#a9c568", "#597538"], "pattern": "cactus" },
  "galaxy": { "base": ["#6545ad", "#45277f", "#193b70", "#101b3a"], "eye": "#fff6da", "rim": "#c1b0f5", "shine": 0.21, "shade": 0.32, "pattern": "galaxy", "antenna": ["#f0dfff", "#ad84ed", "#57338e"] },
  "matcharib": { "base": ["#d1ef9b", "#96c953", "#6ba737", "#3e6e29"], "eye": "#fff9de", "rim": "#d6ecb0", "shine": 0.08, "shade": 0.28, "antenna": ["#d5eeac", "#96c85c", "#548039"], "pattern": "matcharib", "matte": true },
  "cloud": { "base": ["#b5e0f2", "#86bfe0", "#5f9bc9", "#3e73a4"], "eye": "#264c76", "rim": "#e9f7ff", "shine": 0.2, "shade": 0.18, "antenna": ["#e9f7ff", "#78a6ce", "#355c89"], "pattern": "second-cloud" },
  "wave": { "base": ["#5b7fa5", "#3f648e", "#2b4c77", "#20395d"], "eye": "#fff1d4", "rim": "#c6dded", "shine": 0.46, "shade": 0.25, "antenna": ["#c6dded", "#3f648e", "#20395d"], "pattern": "wave" },
  "raindrop": { "base": ["#dbd9d0", "#b9bbb4", "#919a97", "#6b7b7c"], "eye": "#334b52", "rim": "#f4f0de", "shine": 0.7, "shade": 0.25, "antenna": ["#f4f0de", "#b9bbb4", "#6b7b7c"], "pattern": "raindrop" },
  "snowflake": { "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "eye": "#fff1cf", "rim": "#bccfe1", "shine": 0.15, "shade": 0.25, "antenna": ["#bccfe1", "#394f71", "#1a2a43"], "matte": true, "pattern": "snowflake" },
  "polka": { "base": ["#af9beb", "#8c72d9", "#7860c4", "#5a469e"], "eye": "#fff9e8", "rim": "#e2d5ff", "shine": 0.34, "shade": 0.28, "antenna": ["#fff2ae", "#f2d77d", "#b9963b"], "pattern": "dots" },
  "carbon": { "base": ["#4a5557", "#2c3639", "#1b2428", "#10191e"], "eye": "#e1f3e9", "rim": "#aabfbe", "shine": 0.29, "shade": 0.36, "pattern": "carbon", "antenna": ["#d2e2de", "#647b7a", "#263d42"] },
  "blueprint": { "base": ["#6a9ed4", "#477ebc", "#2d609f", "#244a85"], "eye": "#effbff", "rim": "#c3e6ff", "shine": 0.16, "shade": 0.24, "matte": true, "pattern": "blueprint", "antenna": ["#d4f1ff", "#79a9d5", "#366496"] },
  "origami": { "base": ["#f5e5d3", "#e6c7b0", "#b9c7c1", "#a0a8bb"], "eye": "#4a535a", "rim": "#fff0e2", "shine": 0.07, "shade": 0.25, "antenna": ["#fff0e2", "#e6c7b0", "#a0a8bb"], "pattern": "origami", "matte": true },
  "circuit": { "base": ["#3c6c61", "#235347", "#163b34", "#102b29"], "eye": "#e8ffbd", "rim": "#abd5a7", "shine": 0.3, "shade": 0.25, "antenna": ["#abd5a7", "#235347", "#102b29"], "pattern": "circuit" },
  "camo": { "base": ["#b0b594", "#8e9e75", "#71835e", "#4c6247"], "eye": "#fff2ca", "rim": "#d7dfb7", "shine": 0.06, "shade": 0.22, "antenna": ["#d7dfb7", "#7c8c5c", "#405237"], "pattern": "revised-camo", "matte": true },
  "topo": { "base": ["#7dbbb6", "#519a98", "#347b80", "#235d68"], "eye": "#efffe4", "rim": "#bcebd6", "shine": 0.15, "shade": 0.25, "antenna": ["#bcebd6", "#519a98", "#235d68"], "pattern": "topo", "matte": true },
  "artdeco": { "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "eye": "#fff1cf", "rim": "#bccfe1", "shine": 0.4, "shade": 0.25, "antenna": ["#bccfe1", "#394f71", "#1a2a43"], "pattern": "artdeco" },
  "memphis": { "base": ["#e4d6ef", "#bcabd5", "#9a88bc", "#776397"], "eye": "#4e4168", "rim": "#fff0fe", "shine": 0.18, "shade": 0.25, "antenna": ["#fff0fe", "#bcabd5", "#776397"], "matte": true, "pattern": "memphis" },
  "chevron": { "base": ["#f3e8cd", "#e4d5b3", "#c8b48f", "#9e8e70"], "eye": "#3d5052", "rim": "#fff9e6", "shine": 0.07, "shade": 0.2, "antenna": ["#fff9e6", "#eee5d3", "#b5a58b"], "matte": true, "pattern": "second-chevron" },
  "hexbolt": { "base": ["#dbd9d0", "#b9bbb4", "#919a97", "#6b7b7c"], "eye": "#334b52", "rim": "#f4f0de", "shine": 0.55, "shade": 0.25, "antenna": ["#f4f0de", "#b9bbb4", "#6b7b7c"], "pattern": "hexbolt" },
  "rivet": { "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "eye": "#fff1cf", "rim": "#bccfe1", "shine": 0.6, "shade": 0.25, "antenna": ["#bccfe1", "#394f71", "#1a2a43"], "pattern": "rivet" }
};

// src/skins/more-materials.js
var EXTRA = /* @__PURE__ */ new Set(["cork", "pearl", "hologram", "ice", "soap", "leather", "lace", "bamboo", "wave", "origami", "circuit", "topo"]);
function extraTexture(defs, id, kind, el, gradient2) {
  if (!EXTRA.has(kind)) return null;
  const size = { pearl: 240, hologram: 120, ice: 240, soap: 240, copper: 100, leather: 24, cork: 64, knit: 18, bamboo: 32, origami: 120, stained: 80, circuit: 80, koi: 200, sakura: 72, lace: 64, checker: 48, tiger: 120, camo: 120, topo: 160, wave: 48, moon: 160 }[kind];
  const p = el("pattern", { id, width: size, height: size, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, stroke, width = 1, opacity = 1, fill = "none", parent = p) => el("path", { d, stroke, "stroke-width": width, opacity, fill, "stroke-linejoin": "round", "stroke-linecap": "round" }, parent);
  const circle = (cx, cy, r, fill, opacity = 1, parent = p) => el("circle", { cx, cy, r, fill, opacity }, parent);
  if (kind === "pearl") {
    for (let i = 0; i < 20; i++) path(`M-20 ${i * 15}Q90 ${i * 15 - 100} 260 ${i * 15 - 22}`, i % 2 ? "#d5c1e2" : "#fff9e4", 2, 0.35);
  } else if (kind === "hologram") {
    const colors = ["#fff7bc", "#96ffe6", "#d9bcff", "#ffb8de"];
    for (let i = 0; i < 4; i++) path(`M${i * 30 - 60} 0l60 120h18L${i * 30 - 42} 0Z`, "none", 0, 0.28, colors[i]);
    for (const [x, y] of [[25, 26], [91, 83]]) path(`M${x - 6} ${y}h12m-6-6v12`, "#fff", 1, 0.85);
  } else if (kind === "ice") {
    const facets = ["M0 0L110 30 42 119Z", "M110 30L240 0 195 143Z", "M42 119L195 143 121 240Z", "M195 143L240 0 240 240Z"];
    facets.forEach((d, i) => path(d, "#f3ffff", 0.8, 0.18 + i * 0.035, i % 2 ? "#efffff" : "#5b9fc2"));
    path("M110 30L99 80 131 107 121 162M42 119L63 167 50 210", "#f4ffff", 1.1, 0.7);
    for (let i = 0; i < 22; i++) circle(i * 43.7 % 240, i * i * 19.3 % 240, 0.8 + i % 3 * 0.5, "#fff", 0.35);
  } else if (kind === "soap") {
    ["#efb4e5", "#94ddd9", "#faf0b4", "#b9b1e9"].forEach((c, i) => {
      path(`M${25 + i * 3} ${155 - i * 5}C${-5 + i * 3} 80 40 ${20 + i * 4} ${133 + i * 3} ${20 + i * 4}`, c, 3, 0.55);
      path(`M${210 - i * 3} 82Q${253 - i * 4} 190 ${120 - i * 2} ${213 - i * 3}`, c, 2, 0.5);
    });
    for (const [x, y, r] of [[58, 173, 9], [181, 43, 5], [193, 168, 13]]) el("circle", { cx: x, cy: y, r, fill: "none", stroke: "#fff", "stroke-width": 1.4, opacity: 0.5 }, p);
  } else if (kind === "leather") {
    path("M0 3L7 1 12 6 22 3 24 9M0 16L8 11 16 15 24 12M7 1L8 11 4 24M16 15L19 24", "#402719", 0.6, 0.22);
    path("M1 4L7 3 11 7M9 12L15 16 23 13", "#f0d6ad", 0.5, 0.25);
  } else if (kind === "cork") {
    for (let i = 0; i < 65; i++) {
      const x = i * 23.7 % 64, y = i * i * 11.3 % 64, r = 1 + i % 3;
      el("rect", { x, y, width: r * 1.7, height: r, rx: 0.5, fill: ["#76542e", "#fff0c6", "#aa743a"][i % 3], opacity: 0.3, transform: `rotate(${i * 31} ${x} ${y})` }, p);
    }
  } else if (kind === "bamboo") {
    for (let i = -2; i < 4; i++) {
      path(`M${i * 16} -16l64 64`, "#796335", 6, 0.3);
      path(`M${i * 16 + 2} -16l64 64`, "#f1dfad", 3, 0.65);
      path(`M${i * 16} 48l64-64`, "#c6a76c", 6, 0.8);
      path(`M${i * 16 + 2} 48l64-64`, "#f9eac0", 1, 0.55);
    }
  } else if (kind === "origami" || kind === "stained") {
    const s = size, m = s * 0.43;
    const shapes = [`M0 0H${s}L${m} ${m}Z`, `M${s} 0V${s}L${m} ${m}Z`, `M${s} ${s}H0L${m} ${m}Z`, `M0 ${s}V0L${m} ${m}Z`];
    const colors = kind === "stained" ? ["#c29a57", "#508e8d", "#9279a7", "#698bb0"] : ["#fff5dc", "#8ca6ae", "#b5b7d5", "#eab69d"];
    shapes.forEach((d, i) => path(d, kind === "stained" ? "#303951" : "#fff7ef", kind === "stained" ? 2.7 : 0.7, kind === "stained" ? 0.85 : 0.6, colors[i]));
  } else if (kind === "circuit") {
    for (const d of ["M0 12H22L38 28H80", "M8 80V53L24 37V0", "M44 80V57L63 38H80", "M52 0V12L68 28"]) path(d, "#d1bc73", 1.3, 0.7);
    for (const [x, y] of [[38, 28], [24, 37], [44, 57], [68, 28]]) {
      circle(x, y, 3, "#dac98c", 0.9);
      circle(x, y, 1.3, "#285348");
    }
    el("rect", { x: 47, y: 7, width: 14, height: 10, rx: 2, fill: "#102f2c", stroke: "#819d76", "stroke-width": 0.7 }, p);
  } else if (kind === "lace") {
    for (const [x, y] of [[0, 0], [32, 32], [64, 0], [0, 64], [64, 64]]) {
      const g = el("g", { transform: `translate(${x} ${y})` }, p);
      for (let i = 0; i < 8; i++) el("ellipse", { cx: 0, cy: 10, rx: 4, ry: 10, fill: "none", stroke: "#eee1ce", "stroke-width": 0.7, opacity: 0.65, transform: `rotate(${i * 45})` }, g);
      circle(0, 0, 2, "#eee1ce", 0.7, g);
      for (let i = 0; i < 12; i++) circle(Math.cos(i * Math.PI / 6) * 24, Math.sin(i * Math.PI / 6) * 24, 0.7, "#eee1ce", 0.6, g);
    }
  } else if (kind === "topo") {
    for (let i = 0; i < 11; i++) {
      const r = 9 + i * 7;
      path(`M${80 - r} 80C${80 - r * 1.3} ${80 - r} ${80 + r * 0.6} ${80 - r * 1.4} ${80 + r} ${80 - r * 0.4}S${80 + r * 0.4} ${80 + r * 1.4} ${80 - r * 0.4} ${80 + r}S${80 - r} 95 ${80 - r} 80Z`, "#d8edc9", i % 3 === 0 ? 1.2 : 0.6, 0.48);
    }
  } else if (kind === "wave") {
    for (const [x, y] of [[0, 24], [48, 24], [24, 48], [0, 72], [48, 72]]) for (const r of [6, 12, 18, 24]) path(`M${x - r} ${y}a${r} ${r} 0 0 1 ${r * 2} 0`, "#e7e7cf", 1, 0.55);
  }
  return p;
}

// src/skins/collection-materials.js
var COLLECTION = /* @__PURE__ */ new Set(["ceramicblue", "tartan", "argyle", "sashiko", "quilt", "corduroy", "linen", "strawberry", "orangepeel", "chocolate", "waffle", "cookie", "donut", "cactus", "raindrop", "snowflake", "artdeco", "memphis", "hexbolt", "rivet"]);
function collectionTexture(defs, id, kind, el, gradient2) {
  if (!COLLECTION.has(kind)) return null;
  const sizes = { kiwi: 240, lemon: 120, peach: 240, chocolate: 48, waffle: 32, latte: 240, malachite: 160, agate: 160, sandstone: 160, ocean: 120, cloud: 120, tartan: 80, houndstooth: 32, sashiko: 48, corduroy: 12, linen: 24, hexbolt: 48, disco: 80, kintsugi: 160, opart: 160 };
  const s = sizes[kind] || 80;
  const p = el("pattern", { id, width: s, height: kind === "hexbolt" ? 42 : s, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, fill = "none", stroke = "none", width = 1, opacity = 1, parent = p) => el("path", { d, fill, stroke, "stroke-width": width, opacity, "stroke-linecap": "round", "stroke-linejoin": "round" }, parent);
  const circle = (x, y, r, fill, opacity = 1, parent = p) => el("circle", { cx: x, cy: y, r, fill, opacity }, parent);
  const rect = (x, y, w, h, fill, opacity = 1, rx = 0) => el("rect", { x, y, width: w, height: h, fill, opacity, rx }, p);
  const ellipse = (x, y, rx, ry, fill, angle = 0, opacity = 1, parent = p) => el("ellipse", { cx: x, cy: y, rx, ry, fill, opacity, transform: `rotate(${angle} ${x} ${y})` }, parent);
  const specks = (count, colors, radius = 0.6) => {
    for (let i = 0; i < count; i++) circle((i * 31.71 + 7) % s, (i * i * 13.37 + 11) % s, radius + i % 3 * 0.3, colors[i % colors.length], 0.3);
  };
  if (kind === "strawberry") {
    for (const [x, y] of [[16, 18], [55, 58], [58, 13], [13, 57]]) {
      ellipse(x, y, 2.1, 4, "#9d4d57", -18, 0.55);
      ellipse(x - 1, y - 1, 1.3, 2.5, "#ffe7a3", -18, 0.95);
    }
  } else if (kind === "orangepeel") {
    for (let i = 0; i < 85; i++) {
      const x = i * 21.3 % s, y = i * i * 17.7 % s;
      circle(x, y, 1.4, "#b97129", 0.3);
      path(`M${x - 1} ${y + 1}h1.5`, "none", "#fff0b9", 0.7, 0.5);
    }
  } else if (kind === "chocolate") {
    rect(1, 1, 46, 46, "#432a20", 0.5, 5);
    rect(5, 5, 38, 38, "#a57652", 0.5, 4);
    path("M7 40V7H40", "none", "#d4a97d", 1.5, 0.5);
    path("M41 8V41H8", "none", "#3d241c", 2, 0.65);
    path("M13 16L24 11 35 16V31L24 36 13 31Z", "none", "#603b2d", 1, 0.3);
  } else if (kind === "waffle") {
    rect(4, 4, 24, 24, "#a4642e", 0.5, 3);
    rect(7, 7, 18, 18, "#cc8d42", 0.7, 2);
    path("M4 28V4H28", "none", "#ffe2a1", 3, 0.75);
    path("M28 4V28H4", "none", "#9f602d", 2, 0.55);
  } else if (kind === "cookie") {
    specks(45, ["#9f702e", "#fff3bb"]);
    for (let i = 0; i < 8; i++) {
      const x = (i * 29 + 8) % s, y = (i * i * 17 + 6) % s;
      path(`M${x} ${y}l6-2 4 5-3 5-7-2Z`, "#604030", "none", 0, 0.9);
      path(`M${x + 1} ${y}l4-1`, "none", "#ac7b56", 1, 0.6);
    }
  } else if (kind === "donut") {
    const colors = ["#fff3b2", "#8dd4ce", "#f6f0ec", "#8e82c1", "#b64b69"];
    for (let i = 0; i < 18; i++) {
      const x = i * 31.7 % s, y = i * i * 17.1 % s, a = i * 2.3;
      path(`M${x} ${y}l${Math.cos(a) * 5} ${Math.sin(a) * 5}`, "none", colors[i % 5], 2.5, 0.95);
    }
  } else if (kind === "cactus") {
    for (const x of [9, 36, 63]) {
      path(`M${x} 0q-5 20 0 40t0 40`, "none", "#547435", 5, 0.3);
      path(`M${x + 4} 0q-5 20 0 40t0 40`, "none", "#edf2b6", 1.5, 0.6);
      for (const y of [14, 54]) path(`M${x - 3} ${y - 3}l6 6m-6 0 6-6m-3-1v8`, "none", "#fff5cc", 1, 0.85);
    }
  } else if (kind === "raindrop") {
    gradient2(defs, "radialGradient", `${id}-drop`, { cx: ".65", cy: ".7" }, [[0, "#f4ffff", 0.65], [0.6, "#7d9ba6", 0.05], [1, "#213d51", 0.4]]);
    for (const [x, y, r] of [[18, 20, 8], [55, 58, 11], [65, 12, 4], [16, 65, 4]]) {
      ellipse(x, y, r * 0.75, r, `url(#${id}-drop)`, -15);
      path(`M${x - r * 0.4} ${y - r * 0.4}l1-2`, "none", "#fff", 1.4, 0.8);
    }
  } else if (kind === "snowflake") {
    for (const [x, y, r] of [[20, 20, 16], [60, 60, 10]]) for (let i = 0; i < 6; i++) {
      const g = el("g", { transform: `translate(${x} ${y}) rotate(${i * 60})` }, p);
      path(`M0 0V${-r}M0 ${-r * 0.5}l${-r * 0.25} ${-r * 0.25}M0 ${-r * 0.5}l${r * 0.25} ${-r * 0.25}`, "none", "#e5f4f8", 1, 0.8, g);
    }
    specks(12, ["#fff"], 0.5);
  } else if (kind === "tartan") {
    rect(0, 0, s, s, "#782f42", 0.65);
    for (const n of [13, 53]) {
      rect(n, 0, 15, s, "#224f48", 0.65);
      rect(0, n, s, 15, "#224f48", 0.65);
    }
    for (const n of [8, 33, 48, 73]) path(`M${n} 0v80M0 ${n}h80`, "none", "#ead39d", 0.8, 0.7);
  } else if (kind === "argyle") {
    path("M20 0L40 40 20 80 0 40Z", "#6d5b8e", "none", 0, 0.7);
    path("M60 0L80 40 60 80 40 40Z", "#ead6de", "none", 0, 0.75);
    path("M0 0L40 80 80 0M0 80L40 0 80 80", "none", "#fff2d9", 1, 0.75);
  } else if (kind === "sashiko") {
    for (const [x, y] of [[0, 0], [48, 0], [24, 24], [0, 48], [48, 48]]) el("circle", { cx: x, cy: y, r: 24, fill: "none", stroke: "#f4ecdc", "stroke-width": 1, "stroke-dasharray": "3 2", opacity: 0.8 }, p);
  } else if (kind === "quilt") {
    for (const [x, y, c] of [[0, 0, "#a6b5b5"], [40, 0, "#e3c393"], [0, 40, "#d18f94"], [40, 40, "#9298b9"]]) {
      rect(x, y, 40, 40, c, 0.8);
      el("rect", { x: x + 3, y: y + 3, width: 34, height: 34, fill: "none", stroke: "#fff4de", "stroke-width": 1, "stroke-dasharray": "2 2", opacity: 0.8 }, p);
      for (const n of [12, 28]) circle(x + n, y + n, 1.5, "#fff5dd", 0.7);
    }
  } else if (kind === "corduroy") {
    rect(0, 0, 3, 12, "#73482e", 0.35);
    rect(4, 0, 3, 12, "#ffe1aa", 0.4);
    for (let y = 0; y < 12; y += 2) path(`M4 ${y}h5`, "none", "#fff0c6", 0.5, 0.28);
  } else if (kind === "linen") {
    for (let i = 1; i < 24; i += 3) {
      path(`M${i} 0v24`, "none", i % 2 ? "#8b806a" : "#fff8e6", 0.65, 0.38);
      path(`M0 ${i}h24`, "none", i % 2 ? "#fff8e6" : "#8b806a", 0.65, 0.35);
    }
    specks(8, ["#716a59"], 0.4);
  } else if (kind === "artdeco") {
    for (const [x, y] of [[0, 80], [80, 80], [40, 40]]) for (let i = 0; i <= 8; i++) {
      const a = Math.PI + i * Math.PI / 8;
      path(`M${x} ${y}L${x + Math.cos(a) * 40} ${y + Math.sin(a) * 40}`, "none", "#dfc185", 0.9, 0.8);
    }
    path("M0 80A40 40 0 0 1 80 80M0 40A40 40 0 0 1 80 40", "none", "#e5c589", 1.5, 0.8);
  } else if (kind === "memphis") {
    path("M4 18q6-10 12 0t12 0", "none", "#795c9b", 3, 0.9);
    path("M48 10l16 4-10 13Z", "#f2cd79");
    circle(19, 59, 7, "#88bcb3");
    path("M46 57l5-5 5 10 5-10 5 5", "none", "#b36284", 2.5, 0.9);
    for (const [x, y] of [[38, 35], [71, 41], [6, 35]]) circle(x, y, 1.5, "#46526d");
  } else if (kind === "hexbolt") {
    for (const [x, y] of [[0, 0], [24, 0], [48, 0], [12, 21], [36, 21], [0, 42], [24, 42], [48, 42]]) {
      path(`M${x} ${y - 14}l12 7v14l-12 7-12-7v-14Z`, "#748786", "#354e53", 1.5, 0.7);
      path(`M${x - 9} ${y - 5}l9-5 9 5`, "none", "#e3e9d9", 1, 0.6);
    }
  } else if (kind === "rivet") {
    path("M0 0H80V80H0Z", "none", "#132235", 3, 0.65);
    path("M3 77V3H77", "none", "#9cb0c0", 1, 0.55);
    for (const [x, y] of [[9, 9], [71, 9], [9, 71], [71, 71]]) {
      circle(x, y, 3.5, "#172b3d", 0.8);
      circle(x - 1, y - 1, 2.5, "#afbec5", 0.85);
      path(`M${x - 2} ${y - 2}h2`, "none", "#f2f6ee", 0.8, 0.9);
    }
  } else if (kind === "ceramicblue") {
    for (const [x, y] of [[20, 22], [61, 61]]) {
      const g = el("g", { transform: `translate(${x} ${y})` }, p);
      for (let i = 0; i < 6; i++) el("ellipse", { cx: 0, cy: -6, rx: 3, ry: 7, fill: "#4c7097", opacity: 0.8, transform: `rotate(${i * 60})` }, g);
      circle(0, 0, 2, "#e5ebdf", 1, g);
      path("M5 14Q22 28 18 40M10 22q10-13 15-3q-3 8-15 3", "none", "#416d94", 1.2, 0.9, g);
    }
  }
  return p;
}

// src/skins/revised-materials.js
var REVISED = /* @__PURE__ */ new Set(["cow", "dragonfruit", "camo"]);
function revisionTexture(defs, id, kind, el, gradient2) {
  if (!kind.startsWith("revised-")) return null;
  const name = kind.slice(8);
  if (!REVISED.has(name)) return null;
  const p = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, fill = "none", stroke = "none", width = 1, opacity = 1, parent = p) => el("path", { d, fill, stroke, "stroke-width": width, opacity, "stroke-linecap": "round", "stroke-linejoin": "round" }, parent);
  const circle = (cx, cy, r, fill, opacity = 1, parent = p) => el("circle", { cx, cy, r, fill, opacity }, parent);
  const ellipse = (cx, cy, rx, ry, fill, opacity = 1, parent = p) => el("ellipse", { cx, cy, rx, ry, fill, opacity }, parent);
  const rect = (x, y, width, height, fill, opacity = 1, rx = 0, parent = p) => el("rect", { x, y, width, height, fill, opacity, rx }, parent);
  const noise = (n, colors, opacity = 0.18) => {
    for (let i = 0; i < n; i++) circle((i * 73.731 + 13) % 240, (i * i * 29.379 + 19) % 240, 0.25 + i % 3 * 0.18, colors[i % colors.length], opacity);
  };
  const wash = (key, color, opacity, cx, cy, rx, ry) => {
    gradient2(defs, "radialGradient", `${id}-${key}`, {}, [[0, color, opacity], [0.5, color, opacity * 0.6], [1, color, 0]]);
    ellipse(cx, cy, rx, ry, `url(#${id}-${key})`);
  };
  if (name === "cow") {
    for (const d of ["M-10 2H88C99 15 73 28 70 44S37 43 31 65 5 97-10 71Z", "M176-5C161 17 176 35 195 39S204 76 237 86V-5Z", "M-8 162C12 148 33 170 42 177S65 169 77 187 47 219 62 247H-8Z", "M176 208C177 190 204 174 222 181S251 202 237 240H193Z"]) path(d, "#30343c");
    ellipse(160, 44, 8, 5, "#30343c");
  } else if (name === "camo") {
    for (const [d, c] of [
      ["M-5-5H126C113 11 87 16 81 37S43 46 44 67 2 82-5 63Z", "#c1b690"],
      ["M138-5H245V96C218 90 227 60 200 65S158 43 172 27 155 17 138-5Z", "#506b4c"],
      ["M-5 119C24 103 38 124 43 145S81 147 72 177 109 212 92 245H-5Z", "#466149"],
      ["M137 183C138 157 163 166 180 157S195 124 225 133L245 128V245H156C176 225 133 212 137 183Z", "#c0b38e"],
      ["M180 235Q198 203 220 206T245 189V245Z", "#384e3b"]
    ]) path(d, c, "none", 0, 0.9);
    noise(170, ["#e6dcc3", "#2a4533"], 0.1);
  } else if (name === "dragonfruit") {
    el("use", { href: "#headShape", fill: "none", stroke: "#f2a0c0", "stroke-width": 11, opacity: 0.8 }, p);
    for (let i = 0; i < 105; i++) {
      const x = 25 + i * 71.71 % 190, y = 25 + i * i * 37.17 % 190;
      if (y > 92 && y < 159 && x > 51 && x < 184) continue;
      el("ellipse", { cx: x, cy: y, rx: 0.9, ry: 1.7, fill: "#424044", opacity: 0.8, transform: `rotate(${i * 59} ${x} ${y})` }, p);
    }
    noise(140, ["#fff", "#bac2bc"], 0.13);
  }
  return p;
}

// src/skins/second-pass-materials.js
var SECOND = /* @__PURE__ */ new Set(["knit", "kiwi", "lemon", "cloud", "chevron"]);
function secondPassTexture(defs, id, kind, el, gradient2) {
  if (!kind.startsWith("second-")) return null;
  const name = kind.slice(7);
  if (!SECOND.has(name)) return null;
  const p = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, fill = "none", stroke = "none", width = 1, opacity = 1, parent = p) => el("path", { d, fill, stroke, "stroke-width": width, opacity, "stroke-linejoin": "round", "stroke-linecap": "round" }, parent);
  const circle = (cx, cy, r, fill, opacity = 1, parent = p) => el("circle", { cx, cy, r, fill, opacity }, parent);
  const rect = (x, y, width, height, fill, rx = 0, opacity = 1, parent = p) => el("rect", { x, y, width, height, rx, fill, opacity }, parent);
  const ellipse = (cx, cy, rx, ry, fill, opacity = 1, parent = p) => el("ellipse", { cx, cy, rx, ry, fill, opacity }, parent);
  const noise = (count, colors, opacity = 0.2) => {
    for (let i = 0; i < count; i++) circle((i * 71.731 + 13) % 240, (i * i * 29.37 + 9) % 240, 0.25 + i % 3 * 0.2, colors[i % colors.length], opacity);
  };
  const glow = (key, color, opacity, cx, cy, rx, ry) => {
    gradient2(defs, "radialGradient", `${id}-${key}`, {}, [[0, color, opacity], [0.6, color, opacity * 0.5], [1, color, 0]]);
    ellipse(cx, cy, rx, ry, `url(#${id}-${key})`);
  };
  if (name === "knit") {
    for (let x = 23; x < 220; x += 10) for (let y = 24; y < 198; y += 10) {
      path(`M${x - 3} ${y}L${x} ${y + 7} ${x + 3} ${y}`, "none", "#613c57", 3, 0.4);
      path(`M${x - 2} ${y}L${x} ${y + 6} ${x + 2} ${y}`, "none", "#ddb4c9", 1.3, 0.6);
    }
    for (const x of [49, 120, 191]) for (let y = 17; y < 202; y += 32) {
      path(`M${x - 9} ${y}C${x - 10} ${y + 14} ${x + 9} ${y + 17} ${x + 9} ${y + 32}M${x + 9} ${y}C${x + 10} ${y + 14} ${x - 9} ${y + 17} ${x - 9} ${y + 32}`, "none", "#6f4261", 9, 0.9);
      path(`M${x - 9} ${y}C${x - 10} ${y + 14} ${x + 9} ${y + 17} ${x + 9} ${y + 32}M${x + 9} ${y}C${x + 10} ${y + 14} ${x - 9} ${y + 17} ${x - 9} ${y + 32}`, "none", "#d6a5bf", 5, 0.9);
      path(`M${x - 10} ${y}C${x - 11} ${y + 14} ${x + 8} ${y + 17} ${x + 8} ${y + 32}`, "none", "#f0cddd", 1, 0.65);
    }
    rect(0, 199, 240, 41, "#9b6787", 0, 0.9);
    for (let x = 20; x < 222; x += 6) path(`M${x} 200v28`, "none", "#d7aac2", 2, 0.65);
    path("M20 199H220", "none", "#673d57", 2, 0.45);
  } else if (name === "kiwi") {
    glow("pulp", "#e7f4b3", 0.9, 115, 111, 105, 108);
    for (let i = 0; i < 130; i++) {
      const a = i * Math.PI / 65, t = (r) => `${120 + Math.cos(a) * r} ${120 + Math.sin(a) * r}`;
      path(`M${t(29 + i % 5)}L${t(103)}`, "none", i % 3 ? "#e3edaf" : "#739535", 0.6, 0.38);
    }
    ellipse(120, 120, 27, 36, "#f1edca", 0.95);
    for (let i = 0; i < 35; i++) {
      const a = i * Math.PI * 2 / 35, r = 67 + i % 4 * 3, x = 120 + Math.cos(a) * r, y = 120 + Math.sin(a) * (r + 4);
      el("ellipse", { cx: x, cy: y, rx: 1.5, ry: 3.1, fill: "#374c2a", transform: `rotate(${i * 360 / 35 - 90} ${x} ${y})` }, p);
      circle(x - 1, y - 1, 0.55, "#d3dfa2", 0.8);
    }
    noise(180, ["#e8efba", "#6e9239"], 0.18);
  } else if (name === "lemon") {
    const colors = ["#f8d254", "#f9df77", "#f1c544", "#ffe88c"];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.04, b = a + 0.67, point = (r, t) => `${120 + Math.cos(t) * r} ${120 + Math.sin(t) * r}`;
      path(`M${point(12, a + 0.05)}Q${point(57, a - 0.05)} ${point(102, a)}Q${point(118, (a + b) / 2)} ${point(102, b)}Q${point(58, b + 0.05)} ${point(12, b - 0.05)}Z`, colors[i % 4], "#fff0b5", 2, 0.97);
      for (let j = 0; j < 7; j++) {
        const t = a + 0.08 + j * 0.08, r = 76 + j % 3 * 6;
        path(`M${point(23 + j % 3 * 3, t)}Q${point(54, t + 0.015)} ${point(r, t)}`, "none", "#fff4c6", 0.65, 0.64);
      }
    }
    circle(120, 120, 9, "#fff2c5");
    for (const [x, y, a] of [[112, 59, 18], [166, 167, -35]]) el("ellipse", { cx: x, cy: y, rx: 2.6, ry: 5.3, fill: "#fff5cf", transform: `rotate(${a} ${x} ${y})` }, p);
  } else if (name === "cloud") {
    gradient2(defs, "linearGradient", `${id}-cloudcap`, { x1: "0", y1: "0", x2: "0", y2: "1" }, [[0, "#fff", 1], [0.55, "#f6fcff", 1], [1, "#cbdfed", 0.95]]);
    path("M-5-5H245V60C227 76 209 74 197 62C184 87 154 81 148 65C129 88 107 82 101 67C80 91 52 82 49 66C28 80 7 72-5 62Z", `url(#${id}-cloudcap)`);
    glow("haze", "#e9f8ff", 0.37, 35, 204, 69, 23);
  } else if (name === "chevron") {
    for (let y = -30; y < 270; y += 24) for (let x = -30; x < 270; x += 60) {
      const row = Math.round((y + 30) / 24), c = row % 6 === 0 ? "#ac7865" : row % 3 === 0 ? "#c6a76c" : "#678e86";
      path(`M${x} ${y}l30 16v15l-30-16Z`, c, "none", 0, 0.9);
      path(`M${x + 30} ${y + 16}l30-16v15l-30 16Z`, row % 6 === 0 ? "#c4937c" : "#9db3a2", "none", 0, 0.9);
    }
    for (let y = 0; y < 240; y += 2.5) path(`M0 ${y}H240`, "none", "#f9eccd", 0.45, 0.18);
  }
  return p;
}

// src/skins/sports-materials.js
var SPORTS = /* @__PURE__ */ new Set(["basketball", "baseball"]);
function sportsTexture(defs, id, kind, el, gradient2) {
  if (!SPORTS.has(kind)) return null;
  const p = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, stroke, width = 1, fill = "none", opacity = 1, parent = p) => el("path", { d, stroke, "stroke-width": width, fill, opacity, "stroke-linecap": "round", "stroke-linejoin": "round" }, parent);
  if (["basketball", "tennis", "baseball"].includes(kind)) {
    const grain = el("pattern", { id: `${id}-grain`, width: 8, height: 8, patternUnits: "userSpaceOnUse" }, defs);
    {
      el("circle", { cx: 2, cy: 2, r: kind === "basketball" ? 1.05 : 0.45, fill: kind === "basketball" ? "#7f3918" : "#9b8c73", opacity: 0.25 }, grain);
      el("circle", { cx: 6, cy: 6, r: 0.7, fill: "#fff7de", opacity: 0.25 }, grain);
    }
    el("rect", { width: 240, height: 240, fill: `url(#${id}-grain)` }, p);
  }
  if (kind === "basketball") {
    const seams = "M119 0C107 67 106 160 125 240M0 145C65 160 168 157 240 132M29 0C113 47 76 98 0 117M204 0C130 54 166 101 240 111";
    path(seams, "#ffca7a", 6, "none", 0.4);
    path(seams, "#562d21", 3.7);
    path(seams, "#271d1b", 1.2, "none", 0.55);
  } else if (kind === "baseball") {
    for (const side of [-1, 1]) {
      const xAt = (y) => 120 + side * (54 + 28 * Math.sin(Math.PI * (y - 20) / 200));
      let d = "";
      for (let y = 0; y <= 240; y += 4) d += `${y === 0 ? "M" : "L"}${xAt(y)} ${y}`;
      path(d, "#b9a995", 3, "none", 0.45);
      path(d, "#a64d48", 1.3);
      for (let y = 17; y < 232; y += 11) {
        const x = xAt(y);
        path(`M${x - 5} ${y - 3}L${x} ${y + 1}L${x + 5} ${y - 3}`, "#b63d44", 2.3);
        el("circle", { cx: x - 5, cy: y - 3, r: 1.2, fill: "#793b3c" }, p);
        el("circle", { cx: x + 5, cy: y - 3, r: 1.2, fill: "#793b3c" }, p);
      }
    }
  }
  return p;
}

// src/skins/glaze-variants.js
var variant = (source, label, english, colors, antenna, eyeColor) => ({
  source,
  label,
  english,
  antenna,
  palette: {
    baseColor: colors[0],
    bodyColor: colors[1],
    bodyEndColor: colors[2],
    secondaryColor: colors[3],
    reflectionColor: colors[3],
    edgeColor: colors[4],
    ...eyeColor ? { eyeColor } : {}
  }
});
var glazeVariants = {
  jadeglaze: variant(
    "blueglaze",
    "\u4EAE\u91C9\u7FE1\u7FE0\u7EFF",
    "JADE GLAZE",
    ["#086953", "#40c49b", "#12856c", "#b0f1d6", "#ddfff0"],
    ["#effff6", "#50c99f", "#126b57"]
  ),
  berryglaze: variant(
    "blueglaze",
    "\u4EAE\u91C9\u8393\u679C\u7C89",
    "BERRY GLAZE",
    ["#9e285f", "#ec77ac", "#c13b7b", "#ffc6e4", "#fff0f7"],
    ["#fff1f8", "#ed8cba", "#a53169"]
  ),
  amberglaze: variant(
    "blueglaze",
    "\u4EAE\u91C9\u7425\u73C0\u6A59",
    "AMBER GLAZE",
    ["#ae531b", "#f4b053", "#db762b", "#ffe1af", "#fff3dc"],
    ["#fff7dc", "#f2b85e", "#ad5e27"]
  ),
  irisglaze: variant(
    "blueglaze",
    "\u4EAE\u91C9\u9E22\u5C3E\u7D2B",
    "IRIS GLAZE",
    ["#5831a8", "#aa83ef", "#7846cf", "#ddceff", "#f4edff"],
    ["#f7efff", "#b18bed", "#6440ac"]
  ),
  mintice: variant(
    "iceglaze",
    "\u51B0\u900F\u8584\u8377\u7EFF",
    "MINT ICE",
    ["#8bbcae", "#d7f0e5", "#b3d8c9", "#e9fff5", "#f5fff9"],
    ["#ffffff", "#c4e6d7", "#7fae9c"]
  ),
  blushice: variant(
    "iceglaze",
    "\u51B0\u900F\u6A31\u82B1\u7C89",
    "BLUSH ICE",
    ["#c093ab", "#f5dfe9", "#e2bed0", "#fff0f7", "#fff8fc"],
    ["#ffffff", "#e8c9d9", "#b28b9f"]
  ),
  champagneice: variant(
    "iceglaze",
    "\u51B0\u900F\u9999\u69DF\u91D1",
    "CHAMPAGNE ICE",
    ["#c2ac81", "#f4e9d2", "#e0cda8", "#fff6df", "#fffaf0"],
    ["#ffffff", "#e7d8b9", "#b4a078"]
  ),
  lavenderice: variant(
    "iceglaze",
    "\u51B0\u900F\u85B0\u8863\u7D2B",
    "LAVENDER ICE",
    ["#a89ac9", "#e8e1f6", "#cec1e8", "#f4efff", "#fbf8ff"],
    ["#ffffff", "#d8ceeb", "#9f91bd"],
    "#304c6e"
  ),
  blackglaze: variant(
    "blueglaze",
    "\u4EAE\u91C9\u66DC\u77F3\u9ED1",
    "OBSIDIAN GLAZE",
    ["#090d14", "#39434f", "#101923", "#94a5ba", "#dce5ee"],
    ["#d9e3ed", "#4a596a", "#101923"],
    "#ffffff"
  ),
  whiteice: { ...variant(
    "iceglaze",
    "\u51B0\u900F\u971C\u767D",
    "FROST WHITE ICE",
    ["#c0cdd6", "#f6fbff", "#dce8ef", "#effaff", "#ffffff"],
    ["#ffffff", "#e7f2f7", "#abbfc9"],
    "#405765"
  ), number: 119 }
};

// src/skins/layered-texture.js
var arcLayers = ["main", "secondary", "reflection"];
var defaults = { "baseColor": "#253bb9", "bodyColor": "#359ee5", "bodyEndColor": "#2451c9", "bodyGradientStrength": 50, "bodyGradientAngle": 90, "bodyGradientRange": 100, "bodyX": 129, "bodyY": 104, "bodyWidth": 190, "bodyHeight": 166, "bodyBlur": 12, "bodyOpacity": 100, "mainColor": "#ffffff", "mainInset": 10, "mainWidth": 8, "mainStart": 85, "mainLength": 12, "mainFadeRange": 35, "mainFadeStrength": 100, "mainBlur": 1, "mainOpacity": 95, "secondaryColor": "#dbf1ff", "secondaryInset": 5, "secondaryWidth": 4, "secondaryStart": 66, "secondaryLength": 17, "secondaryFadeRange": 35, "secondaryFadeStrength": 100, "secondaryBlur": 1.5, "secondaryOpacity": 30, "reflectionColor": "#a8c7ff", "reflectionInset": 7, "reflectionWidth": 16, "reflectionStart": 26, "reflectionLength": 20, "reflectionFadeRange": 35, "reflectionFadeStrength": 100, "reflectionBlur": 3, "reflectionOpacity": 60, "edgeColor": "#d5efff", "edgeWidth": 4, "edgeBlur": 1.5, "edgeOpacity": 55, "eyeColor": "#ffffff" };
function matchingIceEyeColor(values) {
  const color = values.baseColor || values.bodyColor || "#94afd0";
  const [r, g, b] = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  if (delta) hue = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  const saturation = delta < 0.025 ? 0.08 : Math.max(0.24, Math.min(0.55, delta / (1 - Math.abs(2 * lightness - 1))));
  const chroma = (1 - Math.abs(2 * 0.31 - 1)) * saturation;
  const x = chroma * (1 - Math.abs(hue % 2 - 1)), m = 0.31 - chroma / 2;
  const rgb = [[chroma, x, 0], [x, chroma, 0], [0, chroma, x], [0, x, chroma], [x, 0, chroma], [chroma, 0, x]][Math.floor(hue)];
  return "#" + rgb.map((value) => Math.round((value + m) * 255).toString(16).padStart(2, "0")).join("");
}
function layerDefaults(name) {
  const values = { ...defaults };
  if ((glazeVariants[name]?.source || name) === "iceglaze") Object.assign(values, {
    baseColor: "#94afd0",
    bodyColor: "#d4e3f3",
    bodyEndColor: "#b4cbe3",
    bodyGradientStrength: 0,
    reflectionColor: "#edf7ff",
    edgeColor: "#f3f8ff"
  });
  Object.assign(values, glazeVariants[name]?.palette);
  if (["iceglaze", "mintice", "blushice", "champagneice"].includes(name)) values.eyeColor = matchingIceEyeColor(values);
  return values;
}
function drawRibbon(layer, shape, values, key) {
  const doc = layer.ownerDocument;
  const ns = "http://www.w3.org/2000/svg";
  const fragment = doc.createDocumentFragment();
  const make = (tag, attrs, parent) => {
    const node = doc.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  };
  const span = values[`${key}Length`] / 100;
  const total = shape.getTotalLength();
  const start = values[`${key}Start`] / 100;
  const fadeRange = values[`${key}FadeRange`] / 100;
  const strength = values[`${key}FadeStrength`] / 100;
  const fade = (t) => {
    const distance = Math.min(t, 1 - t);
    const u = fadeRange > 0 ? Math.min(1, Math.max(0, distance / fadeRange)) : 1;
    return 1 - strength + strength * u * u * (3 - 2 * u);
  };
  const at = (length) => shape.getPointAtLength((length % total + total) % total);
  const point = (t) => at((start + t * span) * total);
  const pieces = Math.max(1, Math.ceil(span * 8));
  const defs = make("defs", {}, fragment);
  for (let i = 0; i < pieces; i++) {
    const a = i / pieces, b = (i + 1) / pieces;
    const first = point(a), last = point(b);
    const gradientId = `${layer.id}-fade-${i}`;
    const paint = make("linearGradient", { id: gradientId, gradientUnits: "userSpaceOnUse", x1: first.x, y1: first.y, x2: last.x, y2: last.y }, defs);
    for (let j = 0; j <= 8; j++) make("stop", { offset: j / 8, "stop-color": values[`${key}Color`], "stop-opacity": fade(a + (b - a) * j / 8) }, paint);
    const outer = [], inner = [];
    const steps = Math.max(8, Math.ceil(total * span / pieces / 3));
    for (let j = 0; j <= steps; j++) {
      const t = a + (b - a) * j / steps, distance = (start + t * span) * total;
      const center = point(t), before = at(distance - 0.4), after = at(distance + 0.4);
      const dx = after.x - before.x, dy = after.y - before.y;
      const magnitude = Math.hypot(dx, dy) || 1;
      const halfWidth = values[`${key}Width`] / 2 * (0.15 + 0.85 * Math.sqrt(fade(t)));
      outer.push(`${center.x + dy / magnitude * halfWidth} ${center.y - dx / magnitude * halfWidth}`);
      inner.push(`${center.x - dy / magnitude * halfWidth} ${center.y + dx / magnitude * halfWidth}`);
    }
    make("path", { d: `M${outer.join("L")}L${inner.reverse().join("L")}Z`, fill: `url(#${gradientId})` }, fragment);
  }
  layer.replaceChildren(fragment);
}
function setLayers(get, values, shape) {
  const body = get("body");
  const sx = values.bodyWidth / 200, sy = values.bodyHeight / 200;
  body.setAttribute("transform", `translate(${values.bodyX - 120 * sx} ${values.bodyY - 120 * sy}) scale(${sx} ${sy})`);
  const paint = get("body-paint");
  const angle = values.bodyGradientAngle * Math.PI / 180;
  const radius = values.bodyGradientRange / 200;
  paint.setAttribute("x1", 0.5 - Math.cos(angle) * radius);
  paint.setAttribute("y1", 0.5 - Math.sin(angle) * radius);
  paint.setAttribute("x2", 0.5 + Math.cos(angle) * radius);
  paint.setAttribute("y2", 0.5 + Math.sin(angle) * radius);
  const strength = values.bodyGradientStrength / 100;
  const endColor = "#" + [1, 3, 5].map((offset) => {
    const from = parseInt(values.bodyColor.slice(offset, offset + 2), 16);
    const to = parseInt(values.bodyEndColor.slice(offset, offset + 2), 16);
    return Math.round(from + (to - from) * strength).toString(16).padStart(2, "0");
  }).join("");
  paint.firstElementChild.setAttribute("stop-color", values.bodyColor);
  paint.lastElementChild.setAttribute("stop-color", endColor);
  body.setAttribute("opacity", values.bodyOpacity / 100);
  get("body-blur").firstElementChild.setAttribute("stdDeviation", values.bodyBlur);
  for (const key of arcLayers) {
    const layer = get(key);
    const scale = 1 - values[`${key}Inset`] / 100;
    const offset = 120 * (1 - scale);
    const length = values[`${key}Length`];
    layer.setAttribute("transform", `translate(${offset} ${offset}) scale(${scale})`);
    layer.setAttribute("opacity", length <= 0 ? 0 : values[`${key}Opacity`] / 100);
    drawRibbon(layer, shape, values, key);
    get(`${key}-blur`).firstElementChild.setAttribute("stdDeviation", values[`${key}Blur`]);
  }
  const edge = get("edge");
  edge.setAttribute("stroke", values.edgeColor);
  edge.setAttribute("stroke-width", values.edgeWidth);
  edge.setAttribute("opacity", values.edgeOpacity / 100);
  get("edge-blur").firstElementChild.setAttribute("stdDeviation", values.edgeBlur);
}
function createLayerTexture(defs, id, name, el, gradient2) {
  const values = layerDefaults(name);
  const shape = defs.querySelector("#headShape");
  const p = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  const nodes = /* @__PURE__ */ new Map();
  const add = (key, tag, attrs, parent) => {
    const node = el(tag, { id: `${id}-${key}`, ...attrs }, parent);
    nodes.set(key, node);
    return node;
  };
  const blur = (key) => {
    const filter = add(`${key}-blur`, "filter", { filterUnits: "userSpaceOnUse", x: -200, y: -200, width: 640, height: 640, "color-interpolation-filters": "sRGB" }, defs);
    el("feGaussianBlur", { stdDeviation: 0 }, filter);
    return `url(#${id}-${key}-blur)`;
  };
  const bodyPaint = gradient2(defs, "linearGradient", `${id}-body-paint`, {}, [[0, values.bodyColor], [1, values.bodyEndColor]]);
  nodes.set("body-paint", bodyPaint);
  add("body", "use", { href: "#headShape", fill: `url(#${id}-body-paint)`, filter: blur("body") }, p);
  for (const key of arcLayers) {
    add(key, "g", { filter: blur(key) }, p);
  }
  add("edge", "use", { href: "#headShape", fill: "none", filter: blur("edge") }, p);
  setLayers((key) => nodes.get(key), values, shape);
  p._layerValues = values;
  let drawn = shape.getBBox(), drawnAt = performance.now(), pending = 0;
  const redraw = () => {
    pending = 0;
    if (!p.isConnected) return;
    for (const key of arcLayers) drawRibbon(nodes.get(key), shape, p._layerValues, key);
    drawn = shape.getBBox();
    drawnAt = performance.now();
  };
  const observer = new MutationObserver(() => {
    if (!p.isConnected) {
      observer.disconnect();
      return;
    }
    const box = shape.getBBox();
    const moved = Math.max(
      Math.abs(box.x - drawn.x),
      Math.abs(box.y - drawn.y),
      Math.abs(box.width - drawn.width),
      Math.abs(box.height - drawn.height)
    );
    if (moved > 1.5) redraw();
    else if (moved > 0.5 && !pending) pending = setTimeout(redraw, Math.max(0, 250 - (performance.now() - drawnAt)));
  });
  observer.observe(shape, { attributes: true, attributeFilter: ["d"] });
  return p;
}

// src/skins/metal-tint.js
function metalTint(color, family) {
  const channels = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16) / 255);
  const lightness = (Math.max(...channels) + Math.min(...channels)) / 2;
  const hue = family === "gold" ? 44 / 60 : 22 / 60;
  const saturation = family === "gold" ? 0.58 : 0.48;
  const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = c * (1 - Math.abs(hue % 2 - 1)), m = lightness - c / 2;
  return "#" + [c, x, 0].map((value) => Math.round((value + m) * 255).toString(16).padStart(2, "0")).join("");
}

// src/skins/wood-materials.js
var grainStyles = {
  woodmaple: { seed: 17, dark: "#a17849", light: "#fff0cd", sway: 3.5, bend: 5, knotX: 64, knotY: 163, pores: 32 },
  woodoak: { seed: 29, dark: "#70451e", light: "#ffe3ad", sway: 5, bend: 22, knotX: 142, knotY: 93, pores: 112, cathedral: true },
  woodwalnut: { seed: 43, dark: "#2e1a11", light: "#d8ac79", sway: 9, bend: 29, knotX: 68, knotY: 165, pores: 78, knot: true },
  woodrose: { seed: 59, dark: "#481b13", light: "#edb487", sway: 6, bend: 13, knotX: 176, knotY: 66, pores: 65, slant: 0.09 },
  woodebony: { seed: 73, dark: "#090806", light: "#bb9360", sway: 2, bend: 3, knotX: 190, knotY: 135, pores: 48 }
};
function woodTexture(defs, id, kind, el, gradient2) {
  const grain = grainStyles[kind];
  if (!grain) return null;
  const pattern = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  let seed = grain.seed;
  const random = () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  gradient2(
    defs,
    "linearGradient",
    `${id}-wood-grain`,
    { x1: "0", y1: "0", x2: "1", y2: ".65" },
    [[0, grain.dark, 0.45], [0.45, grain.dark, 0.7], [1, grain.dark, 0.52]]
  );
  gradient2(
    defs,
    "linearGradient",
    `${id}-wood-fiber`,
    { x1: ".1", y1: "0", x2: ".9", y2: "1" },
    [[0, grain.light, 0.3], [0.5, grain.light, 0.17], [1, grain.light, 0.26]]
  );
  const dark = `url(#${id}-wood-grain)`, light = `url(#${id}-wood-fiber)`;
  const warp = el("filter", { id: `${id}-wood-warp`, x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: ".045 .018", numOctaves: 2, seed: grain.seed, result: "grain-noise" }, warp);
  el("feDisplacementMap", { in: "SourceGraphic", in2: "grain-noise", scale: 1.6, xChannelSelector: "R", yChannelSelector: "G" }, warp);
  const fibers = el("g", { filter: `url(#${id}-wood-warp)` }, pattern);
  const stroke = (d, paint, width, opacity, target = fibers) => el("path", {
    d,
    fill: "none",
    stroke: paint,
    "stroke-width": width,
    opacity,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }, target);
  const flow = (x, y, phase) => {
    const distance = x - grain.knotX;
    const aroundKnot = Math.sign(distance) * grain.bend * Math.exp(-Math.abs(distance) / 35) * Math.exp(-(((y - grain.knotY) / 48) ** 2));
    return x + Math.sin(y * 0.023 + phase) * grain.sway + Math.sin(y * 0.057 + phase * 0.7) * grain.sway * 0.22 + aroundKnot + (grain.slant || 0) * (y - 120);
  };
  for (let index = 0; index < 122; index++) {
    const x = -26 + index * 2.45 + random() * 1.4, phase = x * 0.024 + random() * 0.45;
    let d = "";
    for (let y = -24; y <= 264; y += 12) d += `${y === -24 ? "M" : "L"}${flow(x, y, phase).toFixed(2)} ${y}`;
    if (index % 9 === 0) stroke(d, dark, 2.2 + random() * 3.5, 0.08 + random() * 0.09);
    stroke(d, index % 5 === 0 ? light : dark, 0.3 + random() * 0.55, 0.18 + random() * 0.42);
  }
  if (grain.cathedral) {
    for (let index = 0; index < 15; index++) {
      const width = 8 + index * 3.8, top = 145 - index * 7.3, cx = grain.knotX + Math.sin(index * 0.8) * 2;
      stroke(
        `M${cx - width} 258 C${cx - width * 1.18} 201 ${cx - width * 0.72} ${top + 19} ${cx} ${top}
        C${cx + width * 0.7} ${top + 21} ${cx + width * 1.14} 202 ${cx + width} 258`,
        dark,
        index % 4 === 0 ? 1.2 : 0.55,
        0.21 + random() * 0.18
      );
    }
  }
  if (grain.knot) {
    for (let index = 0; index < 6; index++) {
      const rx = 2 + index * 2.3, ry = 5 + index * 5.4, cx = grain.knotX, cy = grain.knotY;
      stroke(`M${cx} ${cy - ry} C${cx + rx * 1.3} ${cy - ry * 0.5} ${cx + rx} ${cy + ry * 0.6} ${cx} ${cy + ry}
        C${cx - rx * 0.85} ${cy + ry * 0.55} ${cx - rx * 1.2} ${cy - ry * 0.6} ${cx} ${cy - ry}Z`, dark, 0.6, 0.46 - index * 0.045);
    }
  }
  for (let index = 0; index < grain.pores; index++) {
    const x = 20 + random() * 200, y = 28 + random() * 180, length = 1.2 + random() * 5.8;
    stroke(`M${x} ${y}q${(random() - 0.5) * 1.4} ${length / 2} ${(random() - 0.5) * 1.4} ${length}`, dark, 0.4 + random() * 0.45, 0.12 + random() * 0.3);
  }
  return pattern;
}

// src/skins/soft-materials.js
var translucentShadowStrength = {
  clearwhite: 0.2,
  clearpale: 0.32,
  clearsilver: 0.46,
  clearweighted: 0.4,
  clearhard: 0.42,
  clearsmoke: 0.68,
  clearink: 1
};
var SOFT = /* @__PURE__ */ new Set(["blackglaze", "blueglaze", "jadeglaze", "berryglaze", "amberglaze", "irisglaze", "iceglaze", "mintice", "blushice", "champagneice", "lavenderice", "whiteice", "clearsilver", "clearweighted", "clearhard", "silverdrop", "woodmaple", "woodoak", "woodwalnut", "woodrose", "woodebony", "matcharib"]);
var LAYERED = /* @__PURE__ */ new Set(["blackglaze", "blueglaze", "jadeglaze", "berryglaze", "amberglaze", "irisglaze", "iceglaze", "mintice", "blushice", "champagneice", "lavenderice", "whiteice"]);
var WOOD = /* @__PURE__ */ new Set(["woodmaple", "woodoak", "woodwalnut", "woodrose", "woodebony"]);
var METAL_FAMILY = { golddrop: "gold", copperdeep: "copper" };
function softTexture(defs, id, kind, el, gradient2) {
  if (!SOFT.has(kind)) return null;
  if (WOOD.has(kind)) return woodTexture(defs, id, kind, el, gradient2);
  if (LAYERED.has(kind)) return createLayerTexture(defs, id, kind, el, gradient2);
  const p = el("pattern", { id, width: 240, height: 240, patternUnits: "userSpaceOnUse" }, defs);
  const path = (d, stroke, width = 1, fill = "none", opacity = 1) => el("path", { d, stroke, "stroke-width": width, fill, opacity, "stroke-linecap": "round", "stroke-linejoin": "round" }, p);
  const metalFamily = METAL_FAMILY[id.replace(/^material-/, "").replace(/-texture$/, "")];
  const radial = (name, stops, attrs = {}) => {
    const palette = metalFamily ? stops.map(([offset, color, opacity = 1]) => [offset, metalTint(color, metalFamily), opacity]) : stops;
    gradient2(defs, "radialGradient", `${id}-${name}`, { cx: ".35", cy: ".25", r: ".8", ...attrs }, palette);
    return `url(#${id}-${name})`;
  };
  const shine = (name, stops) => {
    gradient2(defs, "linearGradient", `${id}-${name}`, { x1: "0", y1: "0", x2: ".3", y2: "1" }, stops);
    return `url(#${id}-${name})`;
  };
  if (kind === "matcharib") {
    const rib = el("pattern", { id: `${id}-ribs`, width: 9, height: 240, patternUnits: "userSpaceOnUse" }, defs);
    gradient2(
      defs,
      "linearGradient",
      `${id}-rib-light`,
      { x1: "0", y1: "0", x2: "1", y2: "0" },
      [[0, "#244d1b", 0.32], [0.25, "#bfe47b", 0.1], [0.48, "#edffc4", 0.26], [0.72, "#5e912e", 0.06], [1, "#244d1b", 0.32]]
    );
    el("rect", { width: 9, height: 240, fill: `url(#${id}-rib-light)` }, rib);
    el("rect", { width: 240, height: 240, fill: `url(#${id}-ribs)` }, p);
    for (let i = 0; i < 240; i++) {
      const x = 22 + i * 31.17 % 196, y = 22 + i * i * 7.73 % 196;
      path(`M${x} ${y}l${i % 2 ? 1 : -1} -2`, i % 3 ? "#e5f9b6" : "#345c23", 0.6, "none", 0.2);
    }
    const glow = radial("nap", [[0, "#eaffb5", 0.3], [0.6, "#ceec95", 0.07], [1, "#eaffb5", 0]]);
    el("ellipse", { cx: 83, cy: 58, rx: 91, ry: 64, fill: glow }, p);
  } else if (["clearsilver", "clearweighted", "clearhard"].includes(kind)) {
    const softEdge = el("filter", { id: `${id}-soft-edge`, x: "-40%", y: "-40%", width: "180%", height: "180%" }, defs);
    el("feGaussianBlur", { stdDeviation: 5 }, softEdge);
    const innerShade = shine("inner-shade", [[0, "#4d6573", 0.08], [0.24, "#344f60", 0.52], [0.6, "#4b687b", 0.37], [1, "#829ca9", 0]]);
    const innerShadeShape = "M181 39C210 55 216 87 213 117C212 145 202 166 190 180L182 169C196 139 200 117 196 90C194 69 189 51 181 39Z";
    const curve = path(innerShadeShape, "none", 0, innerShade);
    curve.setAttribute("filter", `url(#${id}-soft-edge)`);
    const depth = radial("inner-depth", [[0, "#3c5869", 0.34], [0.4, "#658391", 0.18], [1, "#9cb1bd", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 126, cy: 209, rx: 88, ry: 23, fill: depth, transform: "rotate(-5 126 209)" }, p);
    if (kind === "clearweighted") {
      gradient2(
        defs,
        "linearGradient",
        `${id}-weight`,
        { x1: "0", y1: "0", x2: "0", y2: "1" },
        [[0, "#567180", 0], [0.3, "#567180", 0.04], [0.6, "#3e5b6d", 0.24], [0.84, "#2e495c", 0.5], [1, "#253e50", 0.57]]
      );
      el("rect", { x: 0, y: 144, width: 240, height: 96, fill: `url(#${id}-weight)` }, p);
    }
    const transmitted = radial("transmitted", [[0, "#f6fdff", 0.75], [0.3, "#e8f7ff", 0.46], [0.68, "#cbe3ee", 0.15], [1, "#cbe3ee", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 194, cy: 157, rx: 25, ry: 57, fill: transmitted, transform: "rotate(17 194 157)" }, p);
    el("ellipse", { cx: 126, cy: 214, rx: 73, ry: 14, fill: transmitted, opacity: kind === "clearweighted" ? 0.55 : 1 }, p);
    if (kind === "clearhard") {
      const hard = radial("hard-light", [[0, "#ffffff", 1], [0.68, "#ffffff", 1], [0.86, "#ffffff", 0.94], [0.95, "#f4fbff", 0.55], [1, "#f4fbff", 0]], { cx: ".5", cy: ".5", r: ".5" });
      el("ellipse", { cx: 79, cy: 51, rx: 43, ry: 12, fill: hard, transform: "rotate(-18 79 51)" }, p);
    } else {
      const white = radial("softbox", [[0, "#ffffff", 0.96], [0.3, "#ffffff", 0.78], [0.63, "#f4fbff", 0.28], [1, "#e8f3ff", 0]], { cx: ".5", cy: ".5", r: ".5" });
      el("ellipse", { cx: 76, cy: 55, rx: 59, ry: 27, fill: white, transform: "rotate(-18 76 55)" }, p);
    }
    const warm = radial("warm-transmission", [[0, "#fff1da", 0.25], [1, "#fff1da", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 49, cy: 140, rx: 33, ry: 68, fill: warm }, p);
    {
      const bottomShade = gradient2(
        defs,
        "linearGradient",
        `${id}-bottom-shade-v2`,
        { x1: ".5", y1: "0", x2: ".5", y2: "1" },
        [[0, "#476171", 0], [0.24, "#344e60", 0.34], [0.56, "#213b4d", 0.86], [0.8, "#294455", 0.84], [1, "#58717f", 0.22]]
      );
      const bottomSoft = el("filter", { id: `${id}-bottom-soft-v2`, x: "-30%", y: "-100%", width: "160%", height: "300%" }, defs);
      el("feGaussianBlur", { stdDeviation: 3.5 }, bottomSoft);
      const materialName = id.replace(/^material-/, "").replace(/-texture$/, "");
      const bottom = el("g", {
        id: `${id}-bottom-shadow`,
        opacity: translucentShadowStrength[materialName] ?? 1,
        "data-x": 0,
        "data-y": 0,
        "data-width": 100,
        "data-height": 100
      }, p);
      el("path", {
        d: "M39 172C55 186 80 189 120 189C159 189 184 185 201 172C197 188 181 199 158 202C137 205 103 205 81 202C58 199 43 189 39 172Z",
        fill: `url(#${bottomShade.id})`,
        filter: `url(#${id}-bottom-soft-v2)`
      }, bottom);
    }
  } else if (kind === "silverdrop") {
    const dark = radial("studio-dark", [[0, "#43545f", 0.64], [0.35, "#586b76", 0.43], [0.7, "#86969f", 0.14], [1, "#a6b3bb", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 222, cy: 105, rx: 65, ry: 115, fill: dark, transform: "rotate(-12 222 105)" }, p);
    const underside = radial("underside", [[0, "#4d5d67", 0.44], [0.45, "#63747e", 0.22], [1, "#94a4ac", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 126, cy: 237, rx: 128, ry: 70, fill: underside }, p);
    const white = radial("studio-white", [[0, "#ffffff", 0.94], [0.28, "#ffffff", 0.76], [0.6, "#f4faff", 0.26], [1, "#e5f3ff", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 78, cy: 57, rx: 67, ry: 35, fill: white, transform: "rotate(-18 78 57)" }, p);
    const rimLight = radial("rim-light", [[0, "#f6fbff", 0.72], [0.3, "#edf6ff", 0.4], [0.65, "#d8e8f2", 0.12], [1, "#d8e8f2", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 216, cy: 145, rx: 28, ry: 78, fill: rimLight, transform: "rotate(9 216 145)" }, p);
    const floorBounce = radial("floor-bounce", [[0, "#e2ebee", 0.36], [0.45, "#d8e3e8", 0.14], [1, "#d8e3e8", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 120, cy: 222, rx: 92, ry: 24, fill: floorBounce }, p);
    const warm = radial("warm-room", [[0, "#e8ceac", 0.22], [1, "#e8ceac", 0]], { cx: ".5", cy: ".5", r: ".5" });
    el("ellipse", { cx: 39, cy: 137, rx: 35, ry: 75, fill: warm }, p);
  }
  return p;
}

// src/skins/material-library.js
var NS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes = {}, parent) {
  const element = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  parent?.append(element);
  return element;
}
function gradient(defs, tag, id, attributes, stops) {
  const element = svgElement(tag, { id, ...attributes }, defs);
  for (const [offset, color, opacity = 1] of stops) {
    svgElement("stop", { offset, "stop-color": color, "stop-opacity": opacity }, element);
  }
  return element;
}
function texture(defs, id, kind) {
  const extra = softTexture(defs, id, kind, svgElement, gradient) || sportsTexture(defs, id, kind, svgElement, gradient) || secondPassTexture(defs, id, kind, svgElement, gradient) || revisionTexture(defs, id, kind, svgElement, gradient) || collectionTexture(defs, id, kind, svgElement, gradient) || extraTexture(defs, id, kind, svgElement, gradient);
  if (extra) return extra;
  const tileSize = {
    brushed: 8,
    grain: 48,
    wood: 120,
    marble: 220,
    denim: 8,
    carbon: 240,
    galaxy: 220,
    lava: 120,
    terrazzo: 80,
    cow: 160,
    seeds: 52,
    honey: 48,
    blueprint: 80
  }[kind] || 32;
  const pattern = svgElement("pattern", {
    id,
    width: tileSize,
    height: tileSize,
    patternUnits: "userSpaceOnUse",
    ...kind === "stripes" ? { patternTransform: "rotate(-32)" } : {}
  }, defs);
  if (kind === "stripes") {
    svgElement("rect", { width: 14, height: 32, fill: "#fff4f6", opacity: 0.88 }, pattern);
    svgElement("rect", { x: 20, width: 3, height: 32, fill: "#fff4f6", opacity: 0.48 }, pattern);
  } else if (kind === "grain") {
    for (let i = 0; i < 64; i++) {
      svgElement("circle", {
        cx: i * 17.37 % 48,
        cy: i * i * 7.13 % 48,
        r: 0.35 + i % 3 * 0.18,
        fill: i % 2 ? "#fff4de" : "#6f3a27",
        opacity: 0.18
      }, pattern);
    }
  } else if (kind === "dots") {
    for (const [cx, cy] of [[8, 8], [24, 24]]) {
      svgElement("circle", { cx, cy, r: 4.6, fill: "#f6db7b" }, pattern);
    }
  } else if (kind === "denim") {
    svgElement("path", { d: "M-4 8L8-4M0 12L12 0", stroke: "#94daff", "stroke-width": 2.6, opacity: 0.35 }, pattern);
    svgElement("path", { d: "M0 1H8M0 5H8", stroke: "#0a2a49", "stroke-width": 0.2, opacity: 0.45 }, pattern);
  } else if (kind === "carbon") {
    gradient(
      defs,
      "linearGradient",
      `${id}-warp`,
      { x1: "0", y1: "0", x2: "1", y2: "0" },
      [[0, "#142024"], [0.22, "#37464a"], [0.48, "#526064"], [0.72, "#354347"], [1, "#18252a"]]
    );
    gradient(
      defs,
      "linearGradient",
      `${id}-weft`,
      { x1: "0", y1: "0", x2: "0", y2: "1" },
      [[0, "#0d191f"], [0.25, "#27353b"], [0.52, "#3c4c52"], [0.78, "#26363c"], [1, "#101c23"]]
    );
    const weave = svgElement("pattern", {
      id: `${id}-weave`,
      width: 32,
      height: 32,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(-18 120 120)"
    }, defs);
    svgElement("rect", { width: 32, height: 32, fill: "#101b20" }, weave);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const x = col * 8, y = row * 8, vertical = (row - col + 4) % 4 < 2;
      svgElement("rect", {
        x: x + 0.35,
        y: y + 0.35,
        width: 7.3,
        height: 7.3,
        rx: 0.65,
        fill: `url(#${id}-${vertical ? "warp" : "weft"})`
      }, weave);
      for (const offset of [1.7, 3.3, 4.9, 6.5]) {
        svgElement("path", {
          d: vertical ? `M${x + offset} ${y + 0.7}v6.6` : `M${x + 0.7} ${y + offset}h6.6`,
          stroke: vertical ? "#bdc8c6" : "#91a6ab",
          "stroke-width": 0.36,
          opacity: vertical ? 0.24 : 0.18
        }, weave);
      }
    }
    svgElement("rect", { width: 240, height: 240, fill: `url(#${id}-weave)` }, pattern);
    gradient(
      defs,
      "linearGradient",
      `${id}-resin`,
      { x1: ".05", y1: ".1", x2: ".95", y2: ".8" },
      [
        [0, "#e3efec", 0],
        [0.24, "#e3efec", 0.02],
        [0.42, "#e3efec", 0.18],
        [0.55, "#e3efec", 0.05],
        [0.72, "#e3efec", 0],
        [1, "#031119", 0.12]
      ]
    );
    svgElement("rect", { width: 240, height: 240, fill: `url(#${id}-resin)` }, pattern);
  } else if (kind === "galaxy") {
    gradient(defs, "radialGradient", `${id}-cloud`, {}, [[0, "#d77cff", 0.83], [0.35, "#ad59ed", 0.56], [0.65, "#8452d9", 0.25], [1, "#8452d9", 0]]);
    svgElement("ellipse", { cx: 72, cy: 106, rx: 110, ry: 51, fill: `url(#${id}-cloud)`, transform: "rotate(-35 72 106)" }, pattern);
    gradient(defs, "radialGradient", `${id}-blue`, {}, [[0, "#70d4ff", 0.68], [0.4, "#4aabf0", 0.35], [1, "#4aabf0", 0]]);
    svgElement("ellipse", { cx: 150, cy: 64, rx: 72, ry: 65, fill: `url(#${id}-blue)` }, pattern);
    gradient(defs, "radialGradient", `${id}-starlight`, {}, [[0, "#eef8ff", 0.6], [0.25, "#d0e6ff", 0.2], [1, "#bdd9ff", 0]]);
    for (let i = 0; i < 84; i++) {
      const cx = i * 37.13 % 220, cy = i * i * 11.79 % 220, bright = i % 10 === 0;
      if (bright) svgElement("circle", { cx, cy, r: 5.5, fill: `url(#${id}-starlight)` }, pattern);
      svgElement("circle", {
        cx,
        cy,
        r: bright ? 1.85 : 0.75 + i % 3 * 0.22,
        fill: i % 4 ? "#fff5e5" : "#cdefff",
        opacity: 0.64 + i % 4 * 0.11
      }, pattern);
    }
    svgElement("path", { d: "M156 164h14m-7-7v14M44 40h11m-5.5-5.5v11M177 72h9m-4.5-4.5v9", stroke: "#fff2ce", "stroke-width": 1, opacity: 0.95 }, pattern);
  } else if (kind === "terrazzo") {
    const colors = ["#a47d73", "#789b91", "#d3a963", "#a9a1b8", "#e0b2a4"];
    for (let i = 0; i < 24; i++) {
      const x = i * 29.17 % 80, y = i * i * 13.31 % 80, s = 3 + i % 4 * 1.4;
      svgElement("path", { d: `M${x} ${y}l${s} ${s * 0.4} ${-s * 0.3} ${s} ${-s * 0.9} ${-s * 0.3}Z`, fill: colors[i % colors.length], opacity: 0.75 }, pattern);
    }
  } else if (kind === "seeds") {
    for (const [cx, cy, angle] of [[13, 13, -20], [39, 39, 25]]) svgElement("ellipse", { cx, cy, rx: 3.3, ry: 4.6, fill: "#75000c", opacity: 0.75, transform: `rotate(${angle} ${cx} ${cy})` }, pattern);
  } else if (kind === "blueprint") {
    for (let p = 0; p <= 80; p += 10) svgElement("path", { d: `M${p} 0v80M0 ${p}h80`, stroke: "#d0eeff", "stroke-width": p % 40 === 0 ? 0.7 : 0.35, opacity: p % 40 === 0 ? 0.37 : 0.18 }, pattern);
    svgElement("circle", { cx: 40, cy: 40, r: 21, fill: "none", stroke: "#dbf3ff", "stroke-width": 0.6, opacity: 0.36 }, pattern);
    svgElement("path", { d: "M10 10h12m-6-6v12M60 63h12m-6-6v12", stroke: "#dbf3ff", "stroke-width": 0.8, opacity: 0.55 }, pattern);
  }
  return pattern;
}
function applyMaterial(avatar, name) {
  const skin = MATERIALS[name];
  const root = avatar.shadowRoot;
  const defs = root.querySelector("svg defs");
  const head = root.getElementById("head");
  const originalDefs = new Set(defs.children);
  const originalFill = head.getAttribute("fill");
  const originalOpacity = head.getAttribute("fill-opacity");
  const properties = ["--material-eye", "--material-eye-right", "--material-eye-relief", "--material-separate-eye-relief", "--material-antenna", "--material-antenna-rim"];
  const originalProperties = properties.map((key) => [key, avatar.style.getPropertyValue(key)]);
  const id = `material-${name}`;
  const fill = (suffix) => `url(#${id}-${suffix})`;
  let eyeShadowOffset;
  if (skin.raisedEyes) {
    const eyeColor = skin.simpleLayers ? layerDefaults(name).eyeColor : "#ffffff";
    const tintEye = (original) => "#" + [1, 3, 5].map(
      (offset) => Math.round(parseInt(original.slice(offset, offset + 2), 16) * parseInt(eyeColor.slice(offset, offset + 2), 16) / 255).toString(16).padStart(2, "0")
    ).join("");
    gradient(
      defs,
      "radialGradient",
      `${id}-eye-porcelain`,
      { cx: ".32", cy: ".22", r: ".88" },
      [[0, tintEye("#ffffff")], [0.66, tintEye("#f2f3f8")], [0.88, tintEye("#e3e8f1")], [1, tintEye("#b5c4d9")]]
    );
    const relief = svgElement("filter", { id: `${id}-eye-relief`, x: "-60%", y: "-60%", width: "240%", height: "250%", "color-interpolation-filters": "sRGB" }, defs);
    svgElement("feGaussianBlur", { in: "SourceAlpha", stdDeviation: 4, result: "soft-shadow" }, relief);
    eyeShadowOffset = svgElement("feOffset", { in: "soft-shadow", dx: 5, dy: 8, result: "offset-shadow" }, relief);
    svgElement("feFlood", { "flood-color": skin.eyeShadow || (name === "blueglaze" ? "#102674" : "#53759f"), "flood-opacity": 0.34, result: "shadow-color" }, relief);
    svgElement("feComposite", { in: "shadow-color", in2: "offset-shadow", operator: "in", result: "shadow" }, relief);
    svgElement("feOffset", { in: "SourceAlpha", dx: 1, dy: 2, result: "raised-edge" }, relief);
    svgElement("feFlood", { "flood-color": tintEye("#a9bad1"), result: "edge-color" }, relief);
    svgElement("feComposite", { in: "edge-color", in2: "raised-edge", operator: "in", result: "edge" }, relief);
    const merge = svgElement("feMerge", {}, relief);
    for (const source of ["shadow", "edge", "SourceGraphic"]) svgElement("feMergeNode", { in: source }, merge);
  }
  const linear = name === "aurora" || skin.linear;
  const base = gradient(
    defs,
    linear ? "linearGradient" : "radialGradient",
    `${id}-base`,
    linear ? { x1: ".05", y1: ".05", x2: ".85", y2: ".98" } : { cx: ".32", cy: ".17", r: ".95" },
    skin.simpleLayers ? [[0, skin.darkColor], [1, skin.darkColor]] : skin.base.map((color, index) => [index / (skin.base.length - 1), color])
  );
  const specular = gradient(
    defs,
    "radialGradient",
    `${id}-shine`,
    { cx: ".30", cy: ".12", r: ".70" },
    [[0, "#fff", skin.shine], [0.23, "#fff", skin.shine * 0.3], [0.65, "#fff", 0.035], [1, "#fff", 0]]
  );
  const volume = gradient(
    defs,
    "radialGradient",
    `${id}-volume`,
    { cx: ".43", cy: ".30", r: ".76" },
    [[0, "#091126", 0], [0.58, "#091126", 0], [0.82, "#091126", skin.shade * 0.27], [1, "#091126", skin.shade]]
  );
  const rim = gradient(
    defs,
    "linearGradient",
    `${id}-rim`,
    { x1: "0", y1: "0", x2: "1", y2: "1" },
    [[0, "#fff", 0.95], [0.28, skin.rim, 0.6], [0.52, skin.rim, 0.06], [0.82, skin.rim, 0.13], [1, skin.rim, 0.65]]
  );
  const edge = gradient(
    defs,
    "radialGradient",
    `${id}-edge`,
    { cx: ".88", cy: ".83", r: ".55" },
    [[0, skin.rim, 0.25], [0.65, skin.rim, 0.035], [1, skin.rim, 0]]
  );
  const antenna = gradient(
    defs,
    "radialGradient",
    `${id}-antenna`,
    { cx: ".28", cy: ".20", r: ".85" },
    [[0, skin.antenna[0]], [0.43, skin.antenna[1]], [1, skin.antenna[2]]]
  );
  if (skin.pattern) texture(defs, `${id}-texture`, skin.pattern);
  const layers = svgElement("g", { "pointer-events": "none", "aria-hidden": "true" });
  head.after(layers);
  const shape = { href: "#headShape", transform: head.getAttribute("transform") };
  if (skin.pattern) svgElement("use", { ...shape, fill: fill("texture") }, layers);
  if (!skin.simpleLayers) {
    if (skin.translucent) {
      gradient(
        defs,
        "linearGradient",
        `${id}-glass`,
        { x1: "0", y1: "0", x2: ".6", y2: "1" },
        [[0, "#fff", 0.6], [0.14, "#fff", 0.03], [0.77, "#fff", 0.02], [1, skin.glassTint || "#c5fff2", 0.3]]
      );
      svgElement("use", { ...shape, fill: fill("glass"), stroke: skin.glassRim || "#d6fff5", "stroke-width": 5, "stroke-opacity": skin.glassEdgeOpacity ?? 0.25 }, layers);
    }
    svgElement("use", { ...shape, fill: fill("shine") }, layers);
    svgElement("use", { ...shape, fill: fill("volume") }, layers);
    svgElement("use", { ...shape, fill: fill("edge") }, layers);
    svgElement("use", { ...shape, fill: "none", stroke: fill("rim"), "stroke-width": 1.25, opacity: skin.rimOpacity ?? (skin.matte ? 0.3 : 1) }, layers);
  }
  if (skin.stitched) {
    const stitch = { color: "#ead09d", width: 3, dash: "6 6", inset: 0.85, opacity: 0.9, ...skin.stitch };
    svgElement("use", { href: "#headShape", transform: `translate(${120 * (1 - stitch.inset)} ${120 * (1 - stitch.inset)}) scale(${stitch.inset})`, fill: "none", stroke: stitch.color, "stroke-width": stitch.width, "stroke-dasharray": stitch.dash, "stroke-linecap": "round", opacity: stitch.opacity }, layers);
  }
  if (skin.edgeColor) svgElement("use", { ...shape, fill: "none", stroke: skin.edgeColor, "stroke-width": 7, opacity: 0.9 }, layers);
  const eyeParent = root.getElementById("leftEye").parentElement;
  const originalEyeOpacity = eyeParent.style.opacity;
  let mergedSurface;
  if (skin.raisedEyes) {
    const silhouette = svgElement("mask", {
      id: `${id}-joined-eyes`,
      maskUnits: "userSpaceOnUse",
      maskContentUnits: "userSpaceOnUse",
      x: 0,
      y: 0,
      width: 240,
      height: 240,
      "mask-type": "alpha"
    }, defs);
    for (const side of ["left", "right"]) svgElement("use", { href: `#${side}Eye` }, silhouette);
    mergedSurface = svgElement("g", {
      id: `${id}-joined-eye-surface`,
      "pointer-events": "none",
      "aria-hidden": "true",
      "clip-path": eyeParent.getAttribute("clip-path") || "none"
    });
    eyeParent.after(mergedSurface);
    const reliefSurface = svgElement("g", { style: "filter:var(--material-eye-relief,none)" }, mergedSurface);
    svgElement("rect", {
      x: 0,
      y: 0,
      width: 240,
      height: 240,
      fill: "var(--material-eye,#fff)",
      mask: `url(#${id}-joined-eyes)`
    }, reliefSurface);
  }
  function mergeEyes(merged) {
    if (!mergedSurface) return;
    eyeParent.style.opacity = merged ? "0" : originalEyeOpacity;
    mergedSurface.style.display = merged ? "" : "none";
    if (merged) avatar.style.setProperty("--material-separate-eye-relief", "none");
    else avatar.style.removeProperty("--material-separate-eye-relief");
  }
  const onFaceState = (event) => mergeEyes(event.detail?.state === "love");
  const onActionState = (event) => {
    if (event.detail?.action === "love" && event.detail.phase !== "start") mergeEyes(false);
  };
  if (mergedSurface) {
    avatar.addEventListener("face-state", onFaceState);
    avatar.addEventListener("action-state", onActionState);
    mergeEyes(Boolean(avatar._loveFx));
  }
  const style = document.createElement("style");
  style.textContent = `
    #leftBase,#rightBase,#leftInputBase,#rightInputBase{fill:var(--material-eye,#fff)}
    #rightBase,#rightInputBase{fill:var(--material-eye-right,var(--material-eye,#fff))}
    #antennaDot{fill:var(--material-antenna);stroke:var(--material-antenna-rim);stroke-width:.7px}
    ${skin.raisedEyes ? "#leftEye,#rightEye{filter:var(--material-separate-eye-relief,var(--material-eye-relief,none))}" : ""}
  `;
  root.append(style);
  const addedDefs = [...defs.children].filter((node) => !originalDefs.has(node));
  let disposed = false;
  const material = {
    dispose() {
      if (disposed) return;
      disposed = true;
      avatar.removeEventListener("face-state", onFaceState);
      avatar.removeEventListener("action-state", onActionState);
      eyeParent.style.opacity = originalEyeOpacity;
      mergedSurface?.remove();
      for (const node of addedDefs) node.remove();
      layers.remove();
      style.remove();
      if (originalFill === null) head.removeAttribute("fill");
      else head.setAttribute("fill", originalFill);
      if (originalOpacity === null) head.removeAttribute("fill-opacity");
      else head.setAttribute("fill-opacity", originalOpacity);
      for (const [key, value] of originalProperties) {
        if (value) avatar.style.setProperty(key, value);
        else avatar.style.removeProperty(key);
      }
    },
    // Only these coordinates are driven by light(), not the saved material.
    lightKeys: [
      ...!linear ? ["base:cx", "base:cy"] : skin.linear ? ["base:x1", "base:x2"] : [],
      "shine:cx",
      "shine:cy",
      "volume:cx",
      "volume:cy",
      "edge:cx",
      "edge:cy",
      "rim:x1",
      "rim:x2",
      "antenna:cx",
      "antenna:cy"
    ],
    light(x, y) {
      if (eyeShadowOffset) {
        eyeShadowOffset.setAttribute("dx", -x * 8);
        eyeShadowOffset.setAttribute("dy", 5 - y * 6);
      }
      const cx = 0.5 + x * 0.3;
      const cy = 0.3 + y * 0.17;
      if (!linear) {
        base.setAttribute("cx", cx);
        base.setAttribute("cy", cy);
      } else if (skin.linear) {
        base.setAttribute("x1", 0.1 + x * 0.2);
        base.setAttribute("x2", 0.9 + x * 0.2);
      }
      specular.setAttribute("cx", cx);
      specular.setAttribute("cy", cy - 0.1);
      volume.setAttribute("cx", 0.5 + x * 0.12);
      volume.setAttribute("cy", 0.35 + y * 0.08);
      edge.setAttribute("cx", 0.5 - x * 0.42);
      edge.setAttribute("cy", 0.75 - y * 0.12);
      rim.setAttribute("x1", 0.5 + x * 0.5);
      rim.setAttribute("x2", 0.5 - x * 0.5);
      antenna.setAttribute("cx", cx);
      antenna.setAttribute("cy", Math.max(0.1, cy));
    }
  };
  head.setAttribute("fill", fill("base"));
  head.setAttribute("fill-opacity", skin.translucent ? skin.bodyOpacity ?? 0.58 : 1);
  avatar.style.setProperty("--material-eye", skin.raisedEyes ? fill("eye-porcelain") : skin.eye);
  avatar.style.setProperty("--material-eye-right", skin.raisedEyes ? fill("eye-porcelain") : skin.eyeRight || skin.eye);
  if (skin.raisedEyes) avatar.style.setProperty("--material-eye-relief", fill("eye-relief"));
  avatar.style.setProperty("--material-antenna", fill("antenna"));
  avatar.style.setProperty("--material-antenna-rim", skin.rim);
  material.light(-0.5, -0.5);
  return material;
}
export {
  applyMaterial,
  MATERIALS as skins
};

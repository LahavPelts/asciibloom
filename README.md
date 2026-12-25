# Asciibloom

Build a bouquet where every petal is made of tiny colored characters. Pick a vase, add each flower, and set its color, size, tilt and how open it is. Then watch it grow, bloom and sway, and save it as a picture or as text.

![A bouquet of roses, lilies and sunflowers in an urn, drawn with glowing text characters, next to the flower picker](assets/screenshot.jpg)

There are two ways of drawing, chosen in the Look tab:

- **Detailed 3D**: petals are bent 3D surfaces, lit with WebGL 2 and turned into characters, with smoke, glitter, threads of light and falling petals. Petals can be solid or ethereal.
- **Classic**: flat line drawing on a coarser grid. Browsers without WebGL 2 get a finer version of this for the detailed look.

## Run it

Open `index.html` in a browser. There is nothing to install or build. The only outside resource is the Azeret Mono font, and the page works without it.

## Tests

```sh
npm test
```

Needs Node.js 20 or newer. The tests also run on every push.

## Controls

| Action | How |
| --- | --- |
| Add a flower | Tap it in the Flowers tab |
| Move | Drag it, or use the arrow keys |
| Resize and tilt | Two fingers, or the buttons after tapping it |
| Select with the keyboard | Focus the bouquet and press Enter |
| Remove | Delete, or the Remove button |
| Turn the whole bouquet | Drag beside it (detailed look) |
| Watch it bloom again | The play button |
| Fill the screen with the bouquet | The frame button, Escape to leave |
| Start from a scene | Look tab |
| Undo and redo | Ctrl+Z and Ctrl+Shift+Z |

The current bouquet and the shelf are kept in the browser's local storage.

## Code

- `js/flowers.js`: colors and flower shapes
- `js/vases.js`: vase outlines and patterns
- `js/bouquet.js`: the classic look. Paints a bouquet onto a character grid, and turns grids into a canvas, text or HTML
- `js/studio.js`: the detailed look. `SHAPES` describes each flower as a list of bent sheets
- `js/app.js`: the editor
- `css/style.css`: the look

To add a flower, add an entry to `K` in `js/flowers.js`, its name to `NAMES`, and a 3D shape to `SHAPES` in `js/studio.js`. Its function `f(x, y)` gets a point in a circle of radius 1, with y pointing down, and returns `[petal id, brightness from 0 to 1, color role]`, or nothing outside the flower. Outlines are drawn wherever the petal id changes.

## Test

`npm test` (Node 20 or newer)

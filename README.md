# Asciibloom

Build a colorful bouquet where every petal is an ASCII character. Add flowers, drag them into place, recolor, resize and tilt them, choose a wrap and ribbon, write a card, then copy or save the result.

## Run it

Open `index.html` in a browser. There is nothing to install or build. The only outside resource is the Azeret Mono font, and the page works without it.

## Controls

| Action | How |
| --- | --- |
| Add a flower | Tap it in the Flowers tab |
| Move | Drag it, or use the arrow keys |
| Resize and tilt | Two fingers, or the buttons after tapping it |
| Select with the keyboard | Focus the bouquet and press Enter |
| Remove | Delete, or the Remove button |
| Undo and redo | Ctrl+Z and Ctrl+Shift+Z |

The current bouquet and the shelf are kept in the browser's local storage.

## Code

- `js/flowers.js`: colors and flower shapes
- `js/bouquet.js`: paints a bouquet onto an 88 x 64 character grid, and turns the grid into a canvas, text or HTML
- `js/app.js`: the editor
- `css/style.css`: the look

To add a flower, add an entry to `K` in `js/flowers.js` and its name to `NAMES`. Its function `f(x, y)` gets a point in a circle of radius 1, with y pointing down, and returns `[petal id, brightness from 0 to 1, color role]`, or nothing outside the flower. Outlines are drawn wherever the petal id changes.

## Test

`npm test` (Node 20 or newer)

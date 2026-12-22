#!/bin/zsh
# Chrome for the final render. Remotion takes the picture as soon as the page says it is ready; under load some raster tiles are not,
# and a label, a note or the whole picture is missing or repeated for one frame. These flags make Chrome finish every stage first.
d="${0:A:h}/.."; c=("$d"/node_modules/.remotion/chrome-for-testing/**/"Google Chrome for Testing"(.N))
exec "$c[1]" --run-all-compositor-stages-before-draw --disable-checker-imaging --disable-image-animation-resync ${=CHROME_EXTRA} "$@"

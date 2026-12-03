# Test fixtures and sample clip

`cpr.mp4`, `cpr.webm`, `cpr.mjpeg` and `public/samples/cpr-sample.*` are cut from:

**"Migimigi izziv: Reši življenje z Jernejem Celcem – oživljanje"** by Migimigi,
Wikimedia Commons, licensed **CC BY 3.0** —
https://commons.wikimedia.org/wiki/File:Migimigi_izziv-_Re%C5%A1i_%C5%BEivljenje_z_Jernejem_Celcem_%E2%80%93_o%C5%BEivljanje.webm

Changes: the two wide shots of chest compressions on a manikin (source 31.5–35.0 s and
37.1–41.25 s, 7.6 s in total) were joined, scaled to 640×360 (480×270 for the MJPEG camera
feed), looped three times (22.7 s) and re-encoded without audio.

## Reference rate: 97 compressions/min

Measured without MediaPipe: the vertical centroid of the rescuer's blue shirt was tracked
per frame (25 fps), the bottom of each compression found with parabolic refinement, and the
median interval taken (0.62 s → 97/min; 12 compressions per loop; the one interval spanning
the cut between the shots was excluded). End-to-end tests accept 97 ± 8.

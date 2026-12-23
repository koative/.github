# Profile assets

The header is a 15.3 second loop: `header-2.avif` (1600 × 512) and `header-2-mobile.avif` (832 × 640), 30 frames a second. `header-2.jpg` and `header-2-mobile.jpg` are its closing picture, for people who ask for less motion and for browsers without AVIF.

All of it is koative's own artwork, recorded frame by frame from the koative.com stage (`src/scripts/stage.ts` in the site repository): scenes 1, 2, 3, 5 and 6 at 0, 3.1, 5.7, 9.2 and 12.1 seconds. Each word lights up with its lamp, and all three with the last two scenes. The logotype is `brand/svg/logo-on-black.svg` from the same place and the words are set in Archivo (SIL Open Font License). Encoded with ffmpeg's `libsvtav1` in 10 bits, CRF 46 (mobile 50); keep each file under 2 MB.

When a header changes, publish it under a new file name and update `profile/README.md`. GitHub's image cache can keep serving the old file under an unchanged name.

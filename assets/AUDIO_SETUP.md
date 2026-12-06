# How to Add or Replace the Wedding Song, Photos & RSVP Number

Your invitation is configured in [`config.js`](../config.js) so you can customize the song, photos, and WhatsApp RSVP number in seconds without editing HTML or layout code.

## 1. Replace the Background Song
### Option A: Drop in `wedding-music.mp3` (Zero Code Changes)
1. Save or rename your `.mp3` song as `wedding-music.mp3` inside this `assets/` folder:
   `c:\Users\user\Desktop\wedding invitation\assets\wedding-music.mp3`
2. Reload the site — the music fades in automatically when guests tap **Tap to Reveal** on the envelope (or toggle the circular music equalizer button in the bottom-right corner).

### Option B: Custom Filename, URL, or Volume
Open `config.js` in the project folder and edit the `music` block:
```js
music: {
  src: 'assets/your-song.mp3',
  title: 'Wedding Melody',
  subtitle: 'Romantic Instrumental',
  autoplayOnOpen: true,
  defaultVolume: 0.72,
  fadeInMs: 1400,
  fadeOutMs: 900
}
```

### Built-in Fallback & Browser Preview
- While `assets/wedding-music.mp3` is not yet added, clicking play gently activates a soft ambient chord pad so there are zero audio errors.
- Tap the **`♪+`** button next to the bottom-right music icon anytime and click **Preview Any Audio File (.mp3 / .m4a)** to test any track from your device live.

---

## 2. Swap in Real Couple Photos (Optional)
Right now, the **Meet The Couple** portraits and **Golden Memories** Polaroid stack use bespoke royal painted illustrations (`assets/art/couple-bride.jpg`, `assets/art/couple-groom.jpg`, `assets/art/memory-1.jpg`–`3.jpg`).
Whenever you want to replace any illustration with real photos:
1. Drop your `.jpg` / `.png` / `.webp` photos into `assets/`.
2. Update `portraits` or `galleryPhotos` in `config.js`.

---

## 3. Connect WhatsApp RSVP Delivery (Optional)
- Currently, submitting the RSVP form displays a celebratory on-page **Thank You** confirmation card and saves the response in the guest's browser, with **Send via WhatsApp** and **Copy Message** buttons.
- To pre-address WhatsApp RSVPs straight to a family phone number, set `rsvp.whatsappNumber` in `config.js` using country code digits only (e.g., `'919876543210'`).

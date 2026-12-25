# Shahzaib Ahmad, portfolio v2

    npm install
    npm run dev      # http://localhost:3001

- **Text and projects:** `lib/content.ts`
- **Typing page (`/play`):** `components/play`. Words and modes are in `lib/typing.ts`, quotes are `lines` in `lib/content.ts`, keycap colours and rewards are in `lib/rewards.ts`. The home page keyboard always keeps the default colours
- **High-score image:** drawn in `lib/share.ts`, share panel in `components/play/Share.tsx`. The keyboards on it are `public/img/share/*.webp`, one per keycap set
- **Typing on phones:** same page, no 3D keyboard. It uses the phone's own keyboard (`usePhone` in `lib/hooks.ts` decides).
- **Opening animation:** `lib/intro.ts` holds the stages, `components/keyboard/Caps.tsx` flies the keys in.
- **Hero photos:** `components/Photos.tsx`
- **First visit:** light theme and music on, set in `lib/store.ts`. Browsers keep music silent until the first click, tap or key.
- **Search (Ctrl K):** `components/Search.tsx`
- **"How I work" cards:** `components/Cards.tsx`. The 3D drawings are canvas code in `lib/art` (`sheet.ts` paper, `chip.ts` layered device, `world.ts` map with live daylight), and the dock is `components/cards/Dock.tsx`. They only redraw while something moves
- **Pointer, card tilt, bubbles and which sound each part makes:** the `kinds` table in `components/Fx.tsx`
- **Badge:** `components/Lanyard.jsx` is React Bits' lanyard, unchanged. The card pictures are `public/img/badge-*.webp`.
- **Key sounds:** recordings in `public/snd`, cut points in `lib/clips.ts`. They come from [Mechvibes](https://mechvibes.com) (CC BY 4.0), so keep the credit in the footer.
- **Interface sounds and music:** `lib/sound.ts`
- **Colours and type:** top of `app/globals.css`
- **Fingerprint wall:** the page is `components/wall`, the landscape shape is `lib/terrain.ts`. Your own print is `owner` in `components/wall/WallPage.tsx`.
- **Wall entries:** saved in Supabase through `lib/wall.ts`. To set it up, run `supabase/wall.sql` once in your project's SQL editor, then put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in your host's environment settings. Emails and LinkedIn links are shown to anyone who opens a print. To remove a print, delete its row in the `wall_prints` table.
- **3D models:** `blender/keyboard.py` rebuilds the keyboard, `blender/cursors.py` renders the pointers.
- **Name in the footer:** `public/img/name-serif-dark.webp` and `name-serif-light.webp` are pictures, so changing the name means making new ones.

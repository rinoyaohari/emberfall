# Emberfall — Browser RPG + Game Studio Starter

A browser-first 2D RPG prototype built with Phaser, React, TypeScript and Vite.
Supabase integration is optional; the game runs without a Supabase project.

## Features in this starter

- Top-down village prototype with generated placeholder graphics (no paid assets).
- WASD / arrow-key movement.
- NPC interaction with `E`.
- Simple enemy encounter with `SPACE`.
- Basic level, EXP, gold and inventory UI.
- Optional Supabase email/password authentication.
- Optional cloud save/load with per-user Row Level Security.
- Starter SQL tables for game items and quests.

## Run in GitHub Codespaces

1. Create a GitHub repository and upload/push this project.
2. Open the repository and choose **Code → Codespaces → Create codespace on main**.
3. In the terminal:

   ```bash
   npm install
   npm run dev -- --host 0.0.0.0
   ```

4. Open the forwarded port 5173 in the Ports panel.

## Build

```bash
npm run build
```

The production output is written to `dist/`.

## Optional Supabase setup

1. Create a project at https://supabase.com.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Fill in the Supabase project URL and publishable (formerly anon) key.
5. Restart the Vite dev server.

Do not put a Supabase service-role/secret key in browser code. The publishable key is intended for frontend use when Row Level Security is correctly configured.

For production, add email verification, password reset, rate limiting, server-side validation, and stricter admin policies before launching.

## Deploy to Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables if using Supabase.
- Connect the GitHub repository to Cloudflare Pages.

## Current prototype limitations

- Placeholder shapes are used instead of final art and animation.
- The slime encounter is a one-hit prototype, not a full combat system.
- HP is displayed but damage, death, and healing are not implemented yet.
- There is one map and one save slot in the UI.
- Cloud save stores the current basic game state; it is not a secure anti-cheat system.
- This is a browser game/PWA foundation, not a native Android/iOS package.
- Cloud IDE and hosting free tiers have quotas and may change.

## Suggested next milestones

1. Tilemap + sprite animation.
2. Proper combat loop, enemy HP, player damage, potions and respawn.
3. Dialogue and quest state machines.
4. Item definitions and equipment slots.
5. Save migration/versioning and multiple save slots.
6. Studio admin screens for managing quests, items and enemies.
7. PWA manifest, touch controls and mobile testing.

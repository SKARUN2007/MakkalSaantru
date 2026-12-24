# Contributing to MakkalSaantru

Thank you for helping strengthen civic transparency and public-works accountability across Tamil Nadu!

## Local Development Setup

1. **Fork & clone** the repository:
   ```bash
   git clone https://github.com/SKARUN2007/MakkalSaantru.git
   cd MakkalSaantru
   ```
2. **Install dependencies**:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
3. **Configure environment**:
   ```bash
   cp .env.example server/.env
   ```
4. **Run in development mode**:
   ```bash
   npm run dev:server   # Express API on http://localhost:5005
   npm run dev:client   # Vite React UI on http://localhost:5173
   ```

## Coding & Design Standards

- **Theme Support**: Always use CSS variables (`var(--bg-card)`, `var(--bg-surface)`, `var(--text-main)`, `var(--border-subtle)`) so components look crisp in both **Dark Cinematic** and **Kanchipuram Ivory Light** modes.
- **Bilingual Ready**: Provide clean English and Tamil (`isTA`) labels for all citizen-facing copy.
- **Citizen-Friendly Language**: Keep internal implementation details out of public UI labels.
- **Quality Gate**: Before opening a PR, run:
  ```bash
  npm run build
  npm test --prefix server
  ```

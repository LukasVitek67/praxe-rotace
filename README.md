# Praxe rotace

Výuková aplikace pro sledování rotace skupin na praxi.

https://lukasvitek67.github.io/praxe-rotace/

## Popis

Aplikace zobrazuje aktuální stav kam kam skupiny 1, 2, 3 chodí na praxi u učitelů Borisjuk, Krčmařík a Socha. Rotace se každý týden posouvá automaticky kruhem.

## Funkce

- **Zobrazení aktuálního stavu**: Kdo kam jde tento týden
- **Přehled**: Ukazuje plán na několik týdnů dopředu
- **Administrace**: Umožňuje nastavit kruh rotace (východisko, směr)

## Spuštění

```bash
npm install
npm run dev
```

## Dění pro GitHub Pages

```bash
npm install -D gh-pages
npm run build
npx gh-pages -d dist -b gh-pages
```

### Konfigurace vite.config.js pro GH Pages

V souboru `vite.config.js` přidejte base:

```javascript
export default defineConfig({
  plugins: [react()],
  base: '/praxe-rotace/' // název repozitáře
})
```

## Technologie

- React
- Vite
- CSS (flexbox/grid)

## Rotace logika

- 3 skupiny → 3 učitelé
- Rotuje se automaticky každý týden
- Výchozí nastavení: 
  - Týden 0: S1→Krčmařík, S2→Borisjuk, S3→Socha
  - Směr: každý týdek rotuje dolů (index -1)
  - Kotva: pondělí 30. 11. 2026

## Administrace

Po přihlášení můžete:
- změnit výchozí přiřazení (týden 0)
- změnit směr rotace
- změnit datum kotvy (pondělí prvního týdne)
- změny se ukládají v prohlížeči (localStorage)

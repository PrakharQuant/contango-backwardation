# Contango = carry. Backwardation = scarcity.

Interactive educational site explaining contango, backwardation, roll yield, commodity ETFs, and equity index futures.

**Live site:** [https://prakharquant.github.io/contango-backwardation/](https://prakharquant.github.io/contango-backwardation/)

## Quickstart

```bash
git clone https://github.com/PrakharQuant/contango-backwardation.git
cd contango-backwardation
npm install
npm run dev
```

Open http://localhost:5173

```bash
npm test          # Vitest + coverage (≥90% on math module)
npm run build     # production build
```

## Features

- Hero: Contango = carry. Backwardation = scarcity.
- Two-definitions table (F₀ vs S₀ and F₀ vs E[S_T])
- Curve Explorer widget (cost-of-carry formula with live regime badge)
- Convergence Chart with shaded risk premium (Keynes–Hicks)
- Roll Yield Simulator + worked example (100 → 105 = −4.76%/month)
- ETF section (USO / UNG negative roll yield)
- Equity Index Panel
- Printable cheat sheet
- 5-question quiz
- All numbers computed by pure functions in `src/math/`
- Keyboard accessible, responsive to 360px, respects `prefers-reduced-motion`
- GitHub Actions deploys to GitHub Pages

## Further reading

- Keynes, J.M. (1930). *A Treatise on Money*. Theory of normal backwardation.
- Hicks, J.R. (1939). *Value and Capital*. Hedging pressure.
- Working, H. (1949). The theory of price of storage.
- Erb, C.B. & Harvey, C.R. (2006). The Strategic and Tactical Value of Commodity Futures.
- Gorton, G. & Rouwenhorst, K.G. (2006). Facts and Fantasies about Commodity Futures.

## License

MIT — see [LICENSE](LICENSE).

---

Built By [Prakhar Gupta](mailto:bestofprakhar@gmail.com) · [LinkedIn](https://www.linkedin.com/in/prakhar-gupta-5b7250372/) · [X](https://x.com/PrakharQuant)

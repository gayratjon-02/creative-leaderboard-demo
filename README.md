# Creative leaderboard from ad names

Demo with made up data. Not a full product.

Live: https://creative-leaderboard-demo.vercel.app

![Leaderboard with spend coverage and an unmatched row](docs/screenshot.png)

## What it shows

- Strategists, editors and strategist + editor pairs, with spend, revenue, ROAS, CPA and hit rate.
- Today, 7 day and 30 day periods.
- A winner rule (spend floor and ROAS target) you can edit. Hit rate updates as you type.
- Every ad whose name does not parse, with the reason and its spend. The table footer adds
  ranked and unmatched money back up to the total, so nothing drops out unnoticed.

## Name format

```
BR014_CS-Maya_ED-Jon_PA_H3
```

| Part | Meaning |
| --- | --- |
| `BR014` | Brief id |
| `CS-Maya` | Creative strategist |
| `ED-Jon` | Video editor |
| `PA` | Awareness stage: `UA`, `PA`, `SA`, `PR` or `MA` |
| `H3` | Hook number |

The parser is strict. A name that is only close, such as one ending in ` - Copy`, is reported
as unmatched instead of being guessed at.

## How numbers are counted

- ROAS is summed revenue divided by summed spend. CPA is summed spend divided by purchases.
- A winner has spend at or above the floor and ROAS at or above the target, both measured
  inside the selected period.
- Hit rate is winners divided by ads that spent in the period.

## Run it

```
npm install
npm test
npm run build
npm start
```

No backend, no external APIs and no keys. The data comes from a fixed seed in `libs/data.ts`.

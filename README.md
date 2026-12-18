# ReyCompare MCP & Consumer Cost Calculators 🌍

An open-source collection of transparent consumer cost formulas for UK and international shoppers, with a remote Model Context Protocol (MCP) connector for AI assistants.

**[Try the live calculators and comparison listings](https://reycompare.com/calculators)**

## What's included

- A public remote MCP endpoint at `https://reycompare.com/mcp`. Compatible clients can query live, timestamped offers without creating a ReyCompare account.
- Pure JavaScript calculation functions in [`formulas`](formulas/index.js) for travel eSIM and roaming, 24-month broadband with dated price rises, EV home charging, and subscription audits.
- No external dependencies for running the formulas. Prices are provided by the caller, and example prices are illustrative.

## Quick start

For MCP clients that support the `mcpServers` configuration and remote HTTP transport, add:

```json
{
  "mcpServers": {
    "reycompare": {
      "url": "https://reycompare.com/mcp"
    }
  }
}
```

Client configuration varies. Claude, Cursor and ChatGPT may require adding the remote server through their connector or MCP configuration interface.

Example questions:

- Compare 24-month UK fibre broadband deals under £35 per month, including any disclosed price rises.
- I'm travelling to Spain for 10 days. Estimate the cost of an eSIM versus £6-per-day carrier roaming.
- Find SIM-only plans with at least 30 GB of data.

Availability, offers and terms are market-specific. Confirm the provider's latest price and conditions before purchasing. ReyCompare may earn affiliate commission on provider links.

## Live web tools

- [Roaming vs travel eSIM savings](https://reycompare.com/calculators/roaming-vs-esim)
- [24-month fibre broadband total](https://reycompare.com/calculators/fibre-24-month)
- [EV home charging cost](https://reycompare.com/calculators/ev-home-charging-cost)
- [Subscription audit](https://reycompare.com/calculators/subscription-audit)

## Use the formulas locally

Requires Node.js 20 or later. From the repository directory, run `npm test`.

```js
import { roamingVsEsim, broadbandTotal, evCharging, subscriptionAudit } from './formulas/index.js';

roamingVsEsim({ days: 10, dailyRoaming: 6, esimCost: 15 });
// { roamingCost: 60, esimCost: 15, savings: 45 }

broadbandTotal({ startDate: '2026-01-31', monthlyRate: 28, setupFee: 10,
  increases: [{ date: '2027-01-31', amount: 3, type: 'fixed' }] });
// { total: 718, increase: 36 }

evCharging({ distance: 600, efficiency: 4, lossPercent: 10,
  standardRate: 28, offPeakRate: 7, offPeakPercent: 80 });

subscriptionAudit({ monthly: [12, 20, 8], annual: [60] });
```

Monetary values use one consistent currency. EV tariff inputs use minor currency units per kWh (such as pence), and distance and efficiency must use the same unit. Broadband uses monthly billing anniversaries and rounds each monthly price to the nearest minor unit.

## License

The calculation formulas and repository documentation are released under the [MIT License](LICENSE). The hosted comparison catalogue and other production systems are subject to their own terms.

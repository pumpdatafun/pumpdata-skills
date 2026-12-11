# pumpdata skills

pump.fun's whole on-chain history for coding agents and the command line: every pump.fun trade, ever, from [pumpdata.fun](https://pumpdata.fun).

Ask your agent "check this coin", "who are these buyers", "which wallets are worth copying" or "how often do coins at $20K reach 2x", and it answers from the chain's record instead of guessing:

- **the pre-buy check:** the deployer's record, the bundle in the first 10 seconds, whether the curve was bought whole at launch, the insiders' share, how launches like it went, and which skip rules fire
- **wallet classes:** winner, net loser, bot, supply seller or new, for up to 50 wallets at once, each with the reason
- **the wallet leaderboard:** wallets that win over their whole record and still trade, filtered to the ones a copier can keep up with
- **deployer records** and **base rates** for any market-cap band

Facts, not advice. Free with no key and no signup (30 calls every five minutes, 300 a day per IP); a free key from [pumpdata.fun/keys](https://pumpdata.fun/keys?utm_source=skills) has no daily cap. Since Nov 20, 2026 the live part of a coin's `/now` (holders, flow, price impact) and fresh checks past 10 an hour need that free key; an AI assistant fetching for a person and the MCP tools get everything without one.

## The skills

Small skills, one job each; install all of them with the plugin, or copy just the ones you want.

| skill | job |
|---|---|
| [`pump-prebuy-check`](skills/pump-prebuy-check/SKILL.md) | one call before you buy a coin: the dev's record, the first-10-second share, the curve bought at launch, insiders, live holders and price impact |
| [`pump-dev-watch`](skills/pump-dev-watch/SKILL.md) | watch a coin's dev wallet: its sells, and its next launch |
| [`pump-launch-filter`](skills/pump-launch-filter/SKILL.md) | every new launch, filtered down to the few that pass your rules (for a sniper bot, an alert channel or an agent) |
| [`pump-follow-wallets`](skills/pump-follow-wallets/SKILL.md) | whole-record winners a copier can keep up with, and any wallet's class (winner, bot, supply seller, new) |
| [`pump-call-audit`](skills/pump-call-audit/SKILL.md) | did those calls really 40x? Replays a caller's picks with fees, fills and the dead coins, against the base rate |
| [`pumpdata`](skills/pumpdata/SKILL.md) | the full reference: every call, its price, what each answer means |

## Install

**Claude Code**, as a plugin (the skill), plus the MCP server:

```sh
/plugin marketplace add pumpdatafun/pumpdata-skills
/plugin install pumpdata@pumpdata
claude mcp add --transport http pumpdata https://pumpdata.fun/mcp
```

Or by hand: `git clone https://github.com/pumpdatafun/pumpdata-skills && cp -r pumpdata-skills/skills/pumpdata ~/.claude/skills/`.

**Cursor**, in `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "pumpdata": { "url": "https://pumpdata.fun/mcp" } } }
```

**OpenClaw:** copy `skills/pumpdata` into `~/.openclaw/skills/`.

**Hermes:** `hermes skills install well-known:https://pumpdata.fun/.well-known/skills/pumpdata`

**OpenBB:** `pip install openbb-pumpdata`, then `obb.pumpdata.check(mint=...)`, `obb.pumpdata.deployer(address=...)` and seven more ([openbb-pumpdata](https://github.com/pumpdatafun/openbb-pumpdata)).

**Vibe-Trading** (HKUDS), in `~/.vibe-trading/agent.json`, the read tools (since Nov 9 the server also has `buy_coin` and `send_tx`, which build and send a trade the agent's own wallet signs; leave them out of a read channel):

```json
{ "mcpServers": { "pumpdata": {
    "type": "streamableHttp",
    "url": "https://pumpdata.fun/mcp",
    "enabledTools": ["check_coin", "launch_record", "similar_launches", "deployer_record", "wallet_records", "top_wallets", "base_rate", "find_coin", "stats"]
} } }
```

Add `"headers": { "x-api-key": "pdk_..." }` with a free key from [pumpdata.fun/keys](https://pumpdata.fun/keys?utm_source=skills) with no daily cap. The paid `replay` tool is left out of that list on purpose.

**TradingAgents:** five pump.fun tools for its analysts, point-in-time like its own: [examples/tradingagents](examples/tradingagents).

**A client that runs a local command instead of a URL:** `mcp/server.mjs` is the same server over stdio, with no dependencies (Node 18+). It forwards each message to `https://pumpdata.fun/mcp`, so the tools and answers are the hosted ones. Set `PUMPDATA_API_KEY` to send a free key.

```json
{ "mcpServers": { "pumpdata": { "command": "npx", "args": ["-y", "-p", "github:pumpdatafun/pumpdata-skills", "pumpdata-mcp"] } } }
```

Or from a clone: `node mcp/server.mjs`, or `docker build -t pumpdata-mcp . && docker run -i --rm pumpdata-mcp`.

**Any other agent:** point it at [pumpdata.fun/skill.md](https://pumpdata.fun/skill.md), [pumpdata.fun/llms.txt](https://pumpdata.fun/llms.txt) or the [OpenAPI spec](https://pumpdata.fun/openapi.json).

## The CLI

No install, no dependencies, Node 18 or newer:

```sh
npx github:pumpdatafun/pumpdata-skills check <mint>
```

```
pumpdata check <mint>                   the pre-buy check: findings, flags, rules_say
pumpdata launch <mint>                  a launch's record (deployer, bundle, insiders, look-alikes)
pumpdata deployer <address>             a deployer's launches and how they went
pumpdata wallets <address> [...]        each wallet's class, why, PnL and pace (up to 50)
pumpdata top [--followable] [--limit N] the wallet leaderboard
pumpdata similar <mint>                 the launches most like this one, and what each did next
pumpdata baserate <band> [days]         how often coins in a band reached 2x/5x/10x/20x (e.g. 15k-28k 7)
pumpdata stats [YYYY-MM-DD]             a day on pump.fun (yesterday by default)
pumpdata status                         how fresh each layer of the data is right now
pumpdata trending [--window 6h] [--lane new|hot|both]   the coins with the most SOL flowing in, by lane
pumpdata ticker <SYMBOL>                 a ticker's crowd: who else launched it, which ever graduated
pumpdata devwatch <mint> [--every S]     watch the coin's dev: its sells of $1,000+ and its new launches
pumpdata audit <picks.json> [--id ID]    replay a caller's picks with fees, fills and the dead coins ($2 a run, x402)
```

Add `--json` to any command for the raw answer, which is what an agent should read. Set `PUMPDATA_KEY` to use a key.

```
$ pumpdata check 9cRCn9rGT8V2imeM2BaKs13yhMEais3ruM3rPvTGpump
...
Flags: bundled (2 wallets bought 79.3% of the supply in the first 10 seconds); insiders (the deployer and its first buyers hold 79.3% of the supply)
Rules say: skip. Page: https://pumpdata.fun/check/9cRCn9rGT8V2imeM2BaKs13yhMEais3ruM3rPvTGpump

$ pumpdata top --followable --limit 3
333 wallets a copier can follow; the first 3:
#9     DfMxre4cKmvogbLrPigxmibVTTQDuzjdXojWzjCXXhzj    24,481.3 SOL  29202 coins, 13.8 trades/day, holds 247 s
...
```

## How the numbers are made

[pumpdata.fun/methodology](https://pumpdata.fun/methodology) says how each field is built (every record about a launch counts only what happened before it, so a backtest on them has no lookahead), and [pumpdata.fun/status](https://pumpdata.fun/status) shows how fresh each layer is right now.

MIT licensed. Questions: support@pumpdata.fun.

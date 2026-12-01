# Market symbols

Vercel runs node check-market-build.mjs against the checked-in public
market-symbols.json. The deployment build does not need Python or the agent.

When the agent watchlist changes, run this from the Dashboard checkout:

    python -I -B generate_market_symbols.py "../../TradeYounes AI/config.py" --check

Omit --check to regenerate the manifest. The generator never imports the agent.

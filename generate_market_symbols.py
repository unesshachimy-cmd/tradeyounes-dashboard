"""Export the dashboard's public symbol metadata without importing the agent."""

import argparse
import ast
import json
from pathlib import Path


def market_symbols(config):
    public_names = {"PAIRS", "ALLOWED_PAIRS", "SYMBOLS_MAP"}
    values = {}
    for statement in ast.parse(config.read_bytes()).body:
        if isinstance(statement, ast.Assign):
            for target in statement.targets:
                if isinstance(target, ast.Name) and target.id in public_names:
                    if target.id in values:
                        raise ValueError(f"Duplicate assignment: {target.id}")
                    values[target.id] = ast.literal_eval(statement.value)
    pairs, allowed, symbols = (values[key] for key in ("PAIRS", "ALLOWED_PAIRS", "SYMBOLS_MAP"))
    return [{"symbol": pair, "title": details["name"], "proName": symbols[pair]}
            for pair, details in pairs.items() if pair in allowed]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if not args.config.is_file():
        parser.exit(1, "Agent config.py is unavailable at the supplied path.\n")
    output = Path(__file__).with_name("market-symbols.json")
    data = (json.dumps(market_symbols(args.config), ensure_ascii=False, indent=2) + "\n").encode()
    if args.check:
        if output.read_bytes() != data:
            parser.exit(1, "market-symbols.json is out of date\n")
    else:
        output.write_bytes(data)


if __name__ == "__main__":
    main()

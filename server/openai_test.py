import json
import os
import sys
import urllib.request


def load_dotenv_key(var_name: str, dotenv_path: str = ".env") -> None:
    """Minimal .env loader for a single key.
    If var is not set in environment, try to read it from .env and set it.
    Lines starting with # are ignored; supports KEY=VALUE format only.
    """
    if os.getenv(var_name):
        return
    try:
        with open(dotenv_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")
                if key == var_name and value:
                    os.environ[var_name] = value
                    return
    except FileNotFoundError:
        pass


def main() -> int:
    # Ensure OPENAI_API_KEY is available (prefer env, fallback to .env)
    load_dotenv_key("OPENAI_API_KEY")
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("ERROR: OPENAI_API_KEY is not set (set env var or add to .env)")
        return 1

    # Simple GET to models endpoint to verify the API key works
    req = urllib.request.Request(
        url="https://api.openai.com/v1/models",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            data = json.loads(body)
            # Print a tiny success summary
            models = data.get("data", [])
            sample = models[0]["id"] if models else "<no-models>"
            print("OK: OpenAI API reachable. Sample model:", sample)
            return 0
    except Exception as e:
        print("ERROR: Failed to reach OpenAI API:", e)
        return 2


if __name__ == "__main__":
    sys.exit(main())



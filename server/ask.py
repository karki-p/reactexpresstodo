import os
import sys
import json
import urllib.request
import urllib.error

def load_dotenv_key(var, path=".env"):
    if os.getenv(var):
        return
    try:
        with open(path) as f:
            for line in f:
                if line.startswith("#") or "=" not in line:
                    continue
                k, v = line.strip().split("=", 1)
                if k == var:
                    os.environ[var] = v.strip().strip('"').strip("'")
    except FileNotFoundError:
        pass

def ask_openai(prompt, model="gpt-4-0613"):
    load_dotenv_key("OPENAI_API_KEY")
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("No OPENAI_API_KEY found.")
        return
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    data = json.dumps({
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions", data=data, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode()
            out = json.loads(body)
            msg = out["choices"][0]["message"]["content"]
            print("OpenAI:", msg)
    except urllib.error.HTTPError as e:
        # Print detailed error payload from OpenAI for clarity
        err_body = e.read().decode(errors="replace")
        print("HTTP Error:", e.code, e.reason)
        try:
            j = json.loads(err_body)
            print("Details:", json.dumps(j, indent=2))
        except Exception:
            print("Details:", err_body)
    except urllib.error.URLError as e:
        print("Network Error:", getattr(e, 'reason', e))

if __name__ == "__main__":
    prompt = " ".join(sys.argv[1:]) or "Say hello world!"
    ask_openai(prompt)
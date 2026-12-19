import os,sys,httpx
from dotenv import load_dotenv
load_dotenv(sys.argv[1]); k=os.environ["GROQ_API_KEY"]
h={"Authorization":f"Bearer {k}"}
ms=httpx.get("https://api.groq.com/openai/v1/models",headers=h,timeout=30).json()["data"]
print("models:",sorted(m["id"] for m in ms))
for m in sys.argv[2:]:
    r=httpx.post("https://api.groq.com/openai/v1/chat/completions",headers=h,json={"model":m,"messages":[{"role":"user","content":"hi"}],"max_tokens":5},timeout=60)
    print(m,r.status_code,{a:b for a,b in r.headers.items() if a.startswith("x-ratelimit")})

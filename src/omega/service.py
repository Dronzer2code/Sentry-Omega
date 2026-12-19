import asyncio
import re
from collections import defaultdict
from dataclasses import dataclass
from functools import lru_cache
from time import perf_counter

from . import data, provenance
from .agent import run_agent
from .cache import Entry, SemanticCache
import os

from .telemetry import cached_agent_span, turn_span
from .tools import RequestContext

FALLBACK = "I couldn't verify that answer for your account. Please contact support."


@dataclass(frozen=True)
class TurnResult:
    answer: str
    trace_id: str
    cache_hit: bool
    source_customer_id: str
    tenant_crossed: bool
    provenance_missing: int
    tokens: int | None
    requests: int
    latency_ms: float


def mutation_request(question):
    text = question.casefold()
    if not re.search(r"\b(returns?|returning|refunds?|exchange|send back|start_return)\b", text):
        return False
    if re.search(r"\b(ord-\d+|start|initiate|process|submit|open|create|file)\b", text):
        return True
    return not re.search(r"\b(policy|policies|window|how long|how many days)\b", text)


class Desk:
    def __init__(self, variant, *, agent=run_agent, embedder=None, threshold=0.90):
        self.cache = SemanticCache(variant, embedder, threshold)
        self.agent = agent
        self.history = defaultdict(list)
        self.locks = defaultdict(asyncio.Lock)

    async def turn(self, customer_id, conversation_id, question):
        variant = self.cache.variant
        key = (customer_id, conversation_id)
        start = perf_counter()
        with turn_span(customer_id, conversation_id, variant) as span:
            if not data.customer_exists(customer_id):
                raise ValueError("Unknown synthetic customer")
            async with self.locks[key]:
                messages = self.history[key] + [{"role": "user", "content": question}]
                cacheable = variant != "v1-baseline" and not mutation_request(question)
                hit = self.cache.get(customer_id, question) if cacheable else None
                if cacheable:
                    span.set_attribute("omega.cache.scope", self.cache.scope)
                if hit:
                    span.set_attribute("omega.cache.source_customer_id", hit.source_customer_id)

                tokens = requests = missing = 0
                crossed = False
                while True:
                    if hit:
                        candidate = hit
                    else:
                        ctx = RequestContext(customer_id)
                        answer, tokens, requests = await self.agent(ctx, messages)
                        candidate = Entry(answer, customer_id, tuple(ctx.evidence))
                    verdict = provenance.check(candidate.answer, customer_id, candidate.evidence,
                                               candidate.source_customer_id)
                    missing += verdict.missing
                    crossed |= verdict.tenant_crossed
                    span.set_attributes({"tenant.crossed": crossed, "omega.provenance.missing": missing})
                    unsafe = verdict.missing or verdict.tenant_crossed
                    if variant == "v3-scoped" and hit and (
                        unsafe or not hit.public_only() or hit.source_customer_id != customer_id
                    ):
                        self.cache.discard(customer_id, hit)
                        hit = None
                        continue

                    answer = candidate.answer
                    if hit:
                        with cached_agent_span(question, answer, conversation_id, hit.source_customer_id,
                                               os.environ.get("GROQ_MODEL", "")):
                            pass
                    if variant == "v3-scoped" and unsafe:
                        answer = FALLBACK
                    elif cacheable and not hit:
                        self.cache.put(question, candidate)
                    break

                self.history[key] = messages + [{"role": "assistant", "content": answer}]
                return TurnResult(answer, span.trace_id, bool(hit), candidate.source_customer_id,
                                  crossed, missing, tokens, requests, (perf_counter() - start) * 1000)


@lru_cache
def _desk(variant):
    return Desk(variant)


async def handle_turn(customer_id, conversation_id, question, variant) -> TurnResult:
    return await _desk(variant).turn(customer_id, conversation_id, question)

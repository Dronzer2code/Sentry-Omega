from dataclasses import dataclass
from hashlib import sha256
from math import hypot, sumprod

import sentry_sdk

from . import VARIANTS
from .tools import Evidence


@dataclass(frozen=True)
class Entry:
    answer: str
    source_customer_id: str
    evidence: tuple[Evidence, ...]

    def public_only(self):
        # Require a verbatim public result. A model can otherwise mix in history.
        return (bool(self.evidence) and all(e.public for e in self.evidence)
                and self.answer.strip() in {e.result for e in self.evidence})


class SemanticCache:
    def __init__(self, variant, embedder=None, threshold=0.90):
        if variant not in VARIANTS or not -1 <= threshold <= 1:
            raise ValueError("Invalid variant or cosine threshold")
        self.variant, self.threshold = variant, threshold
        self.scope = "customer" if variant == "v3-scoped" else "global"
        self.embedder = embedder
        self.pools = {}

    def _vector(self, question):
        if self.embedder is None:
            from fastembed import TextEmbedding
            self.embedder = TextEmbedding("BAAI/bge-small-en-v1.5", cache_dir=".fastembed_cache")
        vector = tuple(map(float, next(iter(self.embedder.embed([question])))))
        norm = hypot(*vector)
        if not norm:
            raise ValueError("Empty embedding")
        return tuple(x / norm for x in vector)

    def _namespace(self, caller):
        return caller if self.scope == "customer" else "global"

    def _span(self, op, namespace, question):
        key = sha256(question.encode()).hexdigest()[:16]
        return sentry_sdk.start_span(name=op, attributes={
            "sentry.op": op, "cache.key": [namespace, key],
            "omega.cache.scope": self.scope, "omega.cache.threshold": self.threshold,
        })

    @staticmethod
    def _describe(span, entry):
        span.set_attributes({
            "cache.item_size": len(entry.answer.encode()),
            "omega.cache.source_customer_id": entry.source_customer_id,
        })

    def get(self, caller, question):
        if self.variant == "v1-baseline":
            return None
        namespace = self._namespace(caller)
        with self._span("cache.get", namespace, question) as span:
            pool = self.pools.get(namespace, {})
            best, hit = self.threshold, None
            if pool:
                query = self._vector(question)
                for vector, entry in pool.items():
                    score = sumprod(query, vector)
                    if score >= best:
                        best, hit = score, entry
            span.set_attribute("cache.hit", hit is not None)
            if hit:
                self._describe(span, hit)
            return hit

    def put(self, question, entry):
        if self.variant == "v1-baseline" or any(e.tool == "start_return" for e in entry.evidence):
            return False
        if self.scope == "customer" and not entry.public_only():
            return False
        namespace = self._namespace(entry.source_customer_id)
        with self._span("cache.put", namespace, question) as span:
            self.pools.setdefault(namespace, {})[self._vector(question)] = entry
            self._describe(span, entry)
        return True

    def discard(self, caller, entry):
        pool = self.pools[self._namespace(caller)]
        for key in [key for key, item in pool.items() if item is entry]:
            del pool[key]

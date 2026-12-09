"""Grounded RAG retrieval engine over curated official Sri Lankan public-service sources."""

import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from app.knowledge.loader import KnowledgeChunk, build_knowledge_chunks

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "to", "of",
    "in", "for", "on", "with", "at", "by", "from", "as", "how", "what",
    "where", "when", "who", "which", "do", "does", "can", "i", "my", "me",
    "need", "get", "apply", "sri", "lanka", "srilanka", "and", "or", "if",
}

# Map common Sinhala/Tamil terms to English retrieval hints so cross-lingual queries retrieve accurately
CROSS_LINGUAL_HINTS: Dict[str, List[str]] = {
    "හැඳුනුම්පත": ["nic", "identity", "drp"],
    "ජාතික": ["nic", "identity"],
    "ගමන්": ["passport", "immigration"],
    "බලපත්‍රය": ["passport", "driving", "licence"],
    "රියදුරු": ["driving", "licence", "dmt", "ntmi"],
    "වෛද්‍ය": ["medical", "ntmi"],
    "උප්පැන්න": ["birth", "certificate", "rgd"],
    "ව්‍යාපාර": ["business", "company", "drc", "eroc"],
    "සමාගම්": ["company", "drc", "eroc"],
    "පොලිස්": ["police", "clearance"],
    "බදු": ["tin", "tax", "ird", "inland", "revenue"],
    "වාහන": ["vehicle", "revenue", "licence", "erl"],
    "ආදායම්": ["revenue", "licence", "erl", "tax", "ird"],
    "ග්‍රාම": ["grama", "niladhari", "residence", "character"],
    "පදිංචි": ["residence", "grama", "niladhari"],
    "විභාග": ["exam", "certificate", "doenets", "ol", "al"],
    "සහතික": ["certificate", "exam", "birth", "grama"],
    "ගාස්තු": ["fee", "fees", "lkr"],
    "ලියකියවිලි": ["documents", "required"],
    "அடையாள": ["nic", "identity", "drp"],
    "கடவுச்சீட்டு": ["passport", "immigration"],
    "சாரதி": ["driving", "licence", "dmt"],
    "பிறப்பு": ["birth", "certificate", "rgd"],
    "நிறுவன": ["company", "business", "drc", "eroc"],
    "காவல்துறை": ["police", "clearance"],
    "வரி": ["tin", "tax", "ird", "inland", "revenue"],
    "வாகன": ["vehicle", "revenue", "licence", "erl"],
    "கிராம": ["grama", "niladhari", "residence", "character"],
    "வதிவிட": ["residence", "grama", "niladhari"],
    "பரீட்சை": ["exam", "certificate", "doenets", "ol", "al"],
    "சான்றிதழ்": ["certificate", "exam", "birth", "grama"],
    "கட்டணம்": ["fee", "fees", "lkr"],
    "ஆவணங்கள்": ["documents", "required"],
}

TOKEN_RE = re.compile(r"[\w\u0D80-\u0DFF\u0B80-\u0BFF]+", re.UNICODE)


def tokenize(text: str) -> List[str]:
    raw_tokens = [tok.lower() for tok in TOKEN_RE.findall(text)]
    expanded: List[str] = []
    for tok in raw_tokens:
        if tok in STOPWORDS or len(tok) < 2:
            continue
        expanded.append(tok)
        for hint_key, hints in CROSS_LINGUAL_HINTS.items():
            if hint_key in tok:
                expanded.extend(hints)
    return expanded


@dataclass
class RetrievalResult:
    chunks: List[Tuple[KnowledgeChunk, float]]
    best_service_id: Optional[str]
    insufficient_evidence: bool


def retrieve_relevant_chunks(
    query: str,
    service_id: Optional[str] = None,
    top_k: int = 4,
    min_score: float = 0.85,
) -> RetrievalResult:
    """Score chunks using TF-IDF cosine similarity + title/service match boost."""
    chunks = build_knowledge_chunks()
    query_tokens = tokenize(query)

    if not query_tokens and not service_id:
        return RetrievalResult(chunks=[], best_service_id=None, insufficient_evidence=True)

    # If user selected a specific service and query is brief, boost that service
    doc_tokens = [tokenize(f"{c.title} {c.section} {c.text}") for c in chunks]
    num_docs = len(chunks)
    df: Counter[str] = Counter()
    for tokens in doc_tokens:
        df.update(set(tokens))

    q_counts = Counter(query_tokens)
    scored: List[Tuple[KnowledgeChunk, float]] = []

    for chunk, tokens in zip(chunks, doc_tokens):
        t_counts = Counter(tokens)
        score = 0.0
        for term, q_tf in q_counts.items():
            if term in t_counts:
                idf = math.log((num_docs + 1) / (df[term] + 1)) + 1.0
                score += (1.0 + math.log(t_counts[term])) * q_tf * idf
                if term in chunk.title.lower():
                    score += 0.65 * idf

        if service_id and chunk.service_id == service_id:
            score += 2.5

        if score > 0:
            scored.append((chunk, round(score, 3)))

    scored.sort(key=lambda item: item[1], reverse=True)
    top = scored[:top_k]

    if not top or (top[0][1] < min_score and not service_id):
        return RetrievalResult(chunks=[], best_service_id=None, insufficient_evidence=True)

    best_sid = top[0][0].service_id
    return RetrievalResult(chunks=top, best_service_id=best_sid, insufficient_evidence=False)

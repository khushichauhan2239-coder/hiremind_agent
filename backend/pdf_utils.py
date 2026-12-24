"""Resume text extraction and explainable skill matching utilities."""

import io
import re

from PyPDF2 import PdfReader


SKILL_ALIASES = {
    "javascript": {"javascript", "js", "ecmascript"},
    "typescript": {"typescript", "ts"},
    "react": {"react", "reactjs"},
    "node.js": {"node.js", "nodejs", "node"},
    "postgresql": {"postgresql", "postgres"},
    "amazon web services": {"amazon web services", "aws"},
    "google cloud platform": {"google cloud platform", "gcp"},
    "machine learning": {"machine learning", "ml"},
    "artificial intelligence": {"artificial intelligence", "ai"},
    "rest api": {"rest api", "restful api"},
    "ci/cd": {"ci/cd", "cicd", "continuous integration", "continuous delivery"},
}


def _normalize_skill_text(value: str) -> str:
    """Normalize punctuation without losing common symbols in skill names."""
    value = (value or "").lower().replace(".net", " dotnet ")
    return re.sub(r"[^a-z0-9+#]+", " ", value).strip()


def _skill_variants(skill: str) -> set[str]:
    normalized = _normalize_skill_text(skill)
    alias_group = next(
        (
            aliases
            for aliases in SKILL_ALIASES.values()
            if normalized in {_normalize_skill_text(alias) for alias in aliases}
        ),
        {skill},
    )
    return {alias for alias in alias_group if alias}


def find_skill_position(skill: str, text: str) -> int:
    """Return the start of an exact or aliased skill mention in source text."""
    for variant in _skill_variants(skill):
        tokens = _normalize_skill_text(variant).split()
        if not tokens:
            continue
        phrase = r"[\s._/\\-]+".join(re.escape(token) for token in tokens)
        match = re.search(rf"(?<![A-Za-z0-9]){phrase}(?![A-Za-z0-9])", text or "", re.IGNORECASE)
        if match:
            return match.start()
    return -1


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from an uploaded PDF's bytes."""
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text


def calculate_match_percentage(job_skills: str, resume_text: str) -> dict:
    """Match whole skill phrases, avoiding accidental substring matches."""
    if not job_skills:
        return {"match_percentage": 0, "matched_skills": [], "missing_skills": []}

    skills = []
    seen = set()
    for raw_skill in job_skills.split(","):
        skill = raw_skill.strip().lower()
        normalized = _normalize_skill_text(skill)
        if normalized and normalized not in seen:
            seen.add(normalized)
            skills.append(skill)

    resume_normalized = f" {_normalize_skill_text(resume_text)} "
    matched = []
    for skill in skills:
        normalized = _normalize_skill_text(skill)
        variants = {_normalize_skill_text(alias) for alias in _skill_variants(skill)}
        if any(f" {variant} " in resume_normalized for variant in variants if variant):
            matched.append(skill)

    missing = [skill for skill in skills if skill not in matched]
    percentage = round((len(matched) / len(skills)) * 100, 2) if skills else 0
    return {
        "match_percentage": percentage,
        "matched_skills": matched,
        "missing_skills": missing,
    }

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import logging
import statistics
import xml.etree.ElementTree as ET
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Dict, Tuple, Optional, Any

logging.disable(logging.CRITICAL)

try:
    import pdfplumber
    HAS_PDFPLUMBER = True
except ImportError:
    HAS_PDFPLUMBER = False

try:
    import fitz
    HAS_PYMUPDF = True
except ImportError:
    HAS_PYMUPDF = False

try:
    from pdfminer.high_level import extract_pages
    from pdfminer.layout import (
        LTTextBox, LTTextLine, LTChar, LTAnon, LTFigure,
        LAParams, LTLayoutContainer,
    )
    HAS_PDFMINER = True
except ImportError:
    HAS_PDFMINER = False

try:
    import pytesseract
    from pdf2image import convert_from_path
    from PIL import Image
    HAS_OCR = True
except ImportError:
    HAS_OCR = False


@dataclass
class ParserConfig:
    y_tolerance: float = 3.0
    x_col_gap: float = 30.0
    col_variance_threshold: float = 80.0
    min_col_words: int = 10
    column_cluster_tolerance: float = 24.0
    min_dense_column_lines: int = 5
    min_column_line_ratio: float = 0.10
    min_column_gap: float = 120.0
    min_column_gap_ratio: float = 0.18
    min_column_y_span_ratio: float = 0.45
    line_split_gap_min: float = 40.0
    line_split_gap_multiplier: float = 8.0

    section_min_caps_ratio: float = 0.75
    section_max_words: int = 8
    section_font_size_ratio: float = 1.15

    hyphen_join: bool = True
    max_blank_lines: int = 2

    broken_word_penalty: float = 2.0
    spacing_penalty: float = 1.0
    coherence_bonus: float = 5.0

    ocr_dpi: int = 300
    ocr_lang: str = "eng"

    max_pages: Optional[int] = None

    block_gap_multiplier: float = 2.5

    anchor_sidebar_headers: bool = True

    deduplicate_lines: bool = True


CONFIG = ParserConfig()

@dataclass
class Word:
    text: str
    x0: float
    y0: float
    x1: float
    y1: float
    page: int
    font_size: float = 0.0
    font_name: str = ""
    bold: bool = False

@dataclass
class Line:
    words: List[Word] = field(default_factory=list)
    page: int = 0

    @property
    def text(self) -> str:
        return " ".join(w.text for w in self.words)

    @property
    def x0(self) -> float:
        return self.words[0].x0 if self.words else 0.0

    @property
    def x1(self) -> float:
        return self.words[-1].x1 if self.words else 0.0

    @property
    def y0(self) -> float:
        return statistics.mean(w.y0 for w in self.words) if self.words else 0.0

    @property
    def width(self) -> float:
        return max(0.0, self.x1 - self.x0)

    @property
    def avg_font_size(self) -> float:
        sizes = [w.font_size for w in self.words if w.font_size > 0]
        return statistics.mean(sizes) if sizes else 0.0

    @property
    def is_bold(self) -> bool:
        return any(w.bold for w in self.words)


@dataclass
class Block:
    lines: List[Line] = field(default_factory=list)
    is_section_header: bool = False
    column: int = 0

    @property
    def text(self) -> str:
        return "\n".join(line.text for line in self.lines)


@dataclass
class ExtractionResult:
    words: List[Word]
    lines: List[Line]
    blocks: List[Block]
    raw_text: str
    extractor: str
    quality_score: float = 0.0
    page_count: int = 0


_DISCOVERED_PDFTOTEXT: Optional[str] = None
_PDFTOTEXT_SEARCHED = False


def _find_pdftotext_binary() -> Optional[str]:
    global _DISCOVERED_PDFTOTEXT, _PDFTOTEXT_SEARCHED
    if _PDFTOTEXT_SEARCHED:
        return _DISCOVERED_PDFTOTEXT

    _PDFTOTEXT_SEARCHED = True
    executable_names = ["pdftotext.exe", "pdftotext"]

    for env_var in ("PDFTOTEXT_PATH", "POPPLER_BIN", "POPPLER_PATH"):
        env_value = os.environ.get(env_var)
        if not env_value:
            continue
        candidate = Path(env_value)
        if candidate.is_file():
            _DISCOVERED_PDFTOTEXT = str(candidate)
            return _DISCOVERED_PDFTOTEXT
        for name in executable_names:
            exe_path = candidate / name
            if exe_path.is_file():
                _DISCOVERED_PDFTOTEXT = str(exe_path)
                return _DISCOVERED_PDFTOTEXT

    for name in executable_names:
        resolved = shutil.which(name)
        if resolved:
            _DISCOVERED_PDFTOTEXT = resolved
            return _DISCOVERED_PDFTOTEXT

    downloads_dir = Path.home() / "Downloads"
    if downloads_dir.exists():
        patterns = [
            "Release-*/poppler-*/Library/bin/pdftotext.exe",
            "Release-*/poppler-*/bin/pdftotext.exe",
            "poppler-*/Library/bin/pdftotext.exe",
            "poppler-*/bin/pdftotext.exe",
        ]
        for pattern in patterns:
            matches = sorted(downloads_dir.glob(pattern))
            if matches:
                _DISCOVERED_PDFTOTEXT = str(matches[-1])
                return _DISCOVERED_PDFTOTEXT

    for env_var in ("ProgramFiles", "ProgramFiles(x86)"):
        root = os.environ.get(env_var)
        if not root:
            continue
        candidates = [
            Path(root) / "poppler" / "Library" / "bin" / "pdftotext.exe",
            Path(root) / "poppler" / "bin" / "pdftotext.exe",
        ]
        for candidate in candidates:
            if candidate.is_file():
                _DISCOVERED_PDFTOTEXT = str(candidate)
                return _DISCOVERED_PDFTOTEXT

    return None

def detect_pdf_type(pdf_path: str) -> str:
    TEXT_CHAR_THRESHOLD = 50
    if HAS_PYMUPDF:
        doc = fitz.open(pdf_path)
        sample = min(3, len(doc))
        total_chars = sum(len(doc[i].get_text("text")) for i in range(sample))
        doc.close()
        avg = total_chars / max(sample, 1)
        return "text" if avg >= TEXT_CHAR_THRESHOLD else "scanned"
    elif HAS_PDFPLUMBER:
        with pdfplumber.open(pdf_path) as pdf:
            sample = min(3, len(pdf.pages))
            total_chars = sum(len(pdf.pages[i].extract_text() or "") for i in range(sample))
        avg = total_chars / max(sample, 1)
        return "text" if avg >= TEXT_CHAR_THRESHOLD else "scanned"
    return "text"

def extract_with_pdfplumber(pdf_path: str, config: ParserConfig) -> List[Word]:
    if not HAS_PDFPLUMBER:
        return []
    words: List[Word] = []
    with pdfplumber.open(pdf_path) as pdf:
        pages = pdf.pages
        if config.max_pages:
            pages = pages[:config.max_pages]
        for page_num, page in enumerate(pages):
            raw_words = page.extract_words(
                x_tolerance=3, y_tolerance=3,
                keep_blank_chars=False, use_text_flow=False,
                extra_attrs=["fontname", "size"],
            )
            for w in raw_words:
                text = w.get("text", "").strip()
                if not text:
                    continue
                font_name = w.get("fontname", "")
                font_size = float(w.get("size", 0.0))
                bold = bool(re.search(r"Bold|bold|BLD|Bd|Demi|Heavy|Black", font_name, re.I))
                words.append(Word(
                    text=text, x0=float(w["x0"]), y0=float(w["top"]),
                    x1=float(w["x1"]), y1=float(w["bottom"]),
                    page=page_num, font_size=font_size, font_name=font_name, bold=bold,
                ))
    return words


def extract_with_pymupdf(pdf_path: str, config: ParserConfig) -> List[Word]:
    if not HAS_PYMUPDF:
        return []
    words: List[Word] = []
    doc = fitz.open(pdf_path)
    num_pages = min(len(doc), config.max_pages or len(doc))
    for page_num in range(num_pages):
        page = doc[page_num]
        raw_words = page.get_text("words")
        text_dict = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)
        font_map: Dict[Tuple[int, int], Tuple[str, float, int]] = {}
        for block in text_dict.get("blocks", []):
            for ln in block.get("lines", []):
                for span in ln.get("spans", []):
                    key = (round(span["origin"][0]), round(span["origin"][1]))
                    font_map[key] = (span.get("font", ""), span.get("size", 0.0), span.get("flags", 0))
        for rw in raw_words:
            x0, y0, x1, y1, text, *_ = rw
            text = text.strip()
            if not text:
                continue
            key = (round(x0), round(y0))
            fname, fsize, flags = font_map.get(key, ("", 0.0, 0))
            bold = bool(flags & 2**4)
            words.append(Word(
                text=text, x0=float(x0), y0=float(y0), x1=float(x1), y1=float(y1),
                page=page_num, font_size=float(fsize), font_name=fname, bold=bold,
            ))
    doc.close()
    return words


def extract_with_pdfminer(pdf_path: str, config: ParserConfig) -> List[Word]:
    if not HAS_PDFMINER:
        return []
    words: List[Word] = []
    laparams = LAParams(line_margin=0.5, word_margin=0.1, char_margin=2.0, all_texts=True)
    X_TOL = 3.0
    for page_num, page_layout in enumerate(extract_pages(pdf_path, laparams=laparams)):
        if config.max_pages and page_num >= config.max_pages:
            break
        page_height = page_layout.height

        def iter_textlines(element):
            if isinstance(element, LTTextLine):
                yield element
            elif hasattr(element, "__iter__"):
                for child in element:
                    yield from iter_textlines(child)

        for element in page_layout:
            for textline in iter_textlines(element):
                current_chars: List[LTChar] = []
                word_groups: List[List[LTChar]] = []
                for ch in textline:
                    if isinstance(ch, LTChar):
                        if current_chars:
                            gap = ch.x0 - current_chars[-1].x1
                            if gap > X_TOL:
                                word_groups.append(current_chars)
                                current_chars = [ch]
                            else:
                                current_chars.append(ch)
                        else:
                            current_chars.append(ch)
                    elif isinstance(ch, LTAnon):
                        if current_chars:
                            word_groups.append(current_chars)
                            current_chars = []
                if current_chars:
                    word_groups.append(current_chars)
                for grp in word_groups:
                    text = "".join(c.get_text() for c in grp).strip()
                    if not text:
                        continue
                    fname = grp[0].fontname if grp else ""
                    fsize = float(grp[0].size) if grp else 0.0
                    bold = bool(re.search(r"Bold|BLD|Demi|Heavy|Black", fname, re.I))
                    words.append(Word(
                        text=text,
                        x0=grp[0].x0, y0=page_height - grp[0].y1,
                        x1=grp[-1].x1, y1=page_height - grp[-1].y0,
                        page=page_num, font_size=fsize, font_name=fname, bold=bold,
                    ))
    return words


def extract_with_ocr(pdf_path: str, config: ParserConfig) -> List[Word]:
    if not HAS_OCR:
        return []
    words: List[Word] = []
    images = convert_from_path(pdf_path, dpi=config.ocr_dpi)
    if config.max_pages:
        images = images[:config.max_pages]
    for page_num, img in enumerate(images):
        data = pytesseract.image_to_data(img, lang=config.ocr_lang, output_type=pytesseract.Output.DICT)
        for i in range(len(data["text"])):
            text = data["text"][i].strip()
            if not text or int(data["conf"][i]) < 30:
                continue
            x0 = float(data["left"][i])
            y0 = float(data["top"][i])
            words.append(Word(
                text=text, x0=x0, y0=y0,
                x1=x0 + float(data["width"][i]),
                y1=y0 + float(data["height"][i]),
                page=page_num,
            ))
    return words


def extract_with_poppler(pdf_path: str, config: ParserConfig) -> List[Word]:
    pdftotext_path = _find_pdftotext_binary()
    if not pdftotext_path:
        return []

    completed = subprocess.run(
        [pdftotext_path, "-bbox-layout", pdf_path, "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if completed.returncode != 0 or not completed.stdout.strip():
        return []

    xml_text = re.sub(r"<!DOCTYPE[^>]*>", "", completed.stdout, count=1, flags=re.I)
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return []

    ns = {"x": "http://www.w3.org/1999/xhtml"}
    pages = root.findall(".//x:page", ns)
    if config.max_pages:
        pages = pages[:config.max_pages]

    words: List[Word] = []
    for page_num, page in enumerate(pages):
        for word_node in page.findall(".//x:word", ns):
            text = "".join(word_node.itertext()).strip()
            if not text:
                continue
            try:
                words.append(Word(
                    text=text,
                    x0=float(word_node.attrib.get("xMin", 0.0)),
                    y0=float(word_node.attrib.get("yMin", 0.0)),
                    x1=float(word_node.attrib.get("xMax", 0.0)),
                    y1=float(word_node.attrib.get("yMax", 0.0)),
                    page=page_num,
                ))
            except (TypeError, ValueError):
                continue
    return words

def group_words_into_lines(words: List[Word], y_tolerance: float) -> List[Line]:
    if not words:
        return []
    sorted_words = sorted(words, key=lambda w: (w.page, w.y0, w.x0))
    lines: List[Line] = []
    current_line: List[Word] = [sorted_words[0]]
    current_y = sorted_words[0].y0
    for word in sorted_words[1:]:
        same_page = word.page == current_line[0].page
        y_diff = abs(word.y0 - current_y)
        if same_page and y_diff <= y_tolerance:
            current_line.append(word)
            current_y = statistics.mean(w.y0 for w in current_line)
        else:
            current_line.sort(key=lambda w: w.x0)
            lines.append(Line(words=current_line, page=current_line[0].page))
            current_line = [word]
            current_y = word.y0
    current_line.sort(key=lambda w: w.x0)
    lines.append(Line(words=current_line, page=current_line[0].page))
    return lines


def split_lines_on_large_gaps(lines: List[Line], config: ParserConfig) -> List[Line]:
    split_lines: List[Line] = []
    for line in lines:
        if len(line.words) < 2:
            split_lines.append(line)
            continue

        positive_gaps = [
            max(0.0, right.x0 - left.x1)
            for left, right in zip(line.words, line.words[1:])
        ]
        real_gaps = [gap for gap in positive_gaps if gap > 0]
        if not real_gaps:
            split_lines.append(line)
            continue

        median_gap = statistics.median_low(real_gaps)
        split_threshold = max(
            config.line_split_gap_min,
            median_gap * config.line_split_gap_multiplier,
        )

        current_words: List[Word] = [line.words[0]]
        emitted_any = False
        for gap, word in zip(positive_gaps, line.words[1:]):
            if gap >= split_threshold and current_words:
                split_lines.append(Line(words=current_words, page=line.page))
                emitted_any = True
                current_words = [word]
            else:
                current_words.append(word)

        if emitted_any:
            split_lines.append(Line(words=current_words, page=line.page))
        else:
            split_lines.append(line)

    return split_lines


MONTH_TOKENS = {
    "JAN", "JANUARY", "FEB", "FEBRUARY", "MAR", "MARCH", "APR", "APRIL",
    "MAY", "JUN", "JUNE", "JUL", "JULY", "AUG", "AUGUST", "SEP",
    "SEPT", "SEPTEMBER", "OCT", "OCTOBER", "NOV", "NOVEMBER",
    "DEC", "DECEMBER", "PRESENT", "CURRENT", "RECENT", "NOW",
}
DATE_TOKEN_RE = re.compile(r"[A-Z]+|\d{4}")
SPACED_CAPS_LINE_RE = re.compile(r"^(?:[A-Z]\s+){4,}[A-Z]$")
NUMERIC_DATE_RANGE_RE = re.compile(
    r"^\s*\d{1,2}/\d{2,4}(?:\s*[–—-]\s*\d{1,2}/\d{2,4})?(?:\s|$)"
)


def _looks_like_date_range(text: str) -> bool:
    if NUMERIC_DATE_RANGE_RE.match(text):
        return True
    normalised = " ".join(
        text.upper()
        .replace("–", "-")
        .replace("—", "-")
        .replace("−", "-")
        .split()
    )
    tokens = DATE_TOKEN_RE.findall(normalised)
    if not tokens:
        return False

    monthish = sum(1 for token in tokens if token in MONTH_TOKENS)
    years = sum(1 for token in tokens if token.isdigit() and len(token) == 4)
    has_range_sep = "-" in normalised or " TO " in normalised
    has_presentish = any(token in {"PRESENT", "CURRENT", "RECENT", "NOW"} for token in tokens)

    if monthish >= 1 and (years >= 1 or has_presentish):
        return True
    if years >= 2 and has_range_sep:
        return True
    if monthish >= 2 and has_range_sep:
        return True
    return False


def _cluster_lines_by_x0(lines: List[Line], tolerance: float) -> List[List[Line]]:
    clusters: List[List[Line]] = []
    for line in sorted(lines, key=lambda item: item.x0):
        if not clusters:
            clusters.append([line])
            continue
        current_cluster = clusters[-1]
        anchor = statistics.median(item.x0 for item in current_cluster)
        if abs(line.x0 - anchor) <= tolerance:
            current_cluster.append(line)
        else:
            clusters.append([line])
    return clusters


def _cluster_is_sidebar_candidate(cluster: List[Line]) -> bool:
    if len(cluster) < 3:
        return False

    labelish = 0
    considered = 0
    for line in cluster:
        if _looks_like_date_range(line.text):
            continue
        words = line.text.split()
        if not words:
            continue
        considered += 1
        alpha = [c for c in line.text if c.isalpha()]
        caps_ratio = sum(1 for c in alpha if c.isupper()) / len(alpha) if alpha else 0.0
        if len(words) <= 4 and caps_ratio >= 0.7:
            labelish += 1

    return considered > 0 and (labelish / considered) >= 0.6


def detect_columns_improved(lines: List[Line], config: ParserConfig) -> Tuple[int, List[float]]:
    if len(lines) < config.min_col_words:
        return 1, []

    min_cluster_lines = max(
        config.min_dense_column_lines,
        int(len(lines) * config.min_column_line_ratio),
    )
    page_left = min(line.x0 for line in lines)
    page_right = max(line.x1 for line in lines)
    page_span = max(page_right - page_left, 1.0)
    page_top = min(line.y0 for line in lines)
    page_bottom = max(line.y0 for line in lines)
    page_y_span = max(page_bottom - page_top, 1.0)
    clusters = _cluster_lines_by_x0(lines, config.column_cluster_tolerance)
    dense_clusters: List[Tuple[float, List[Line]]] = []

    for cluster in clusters:
        if len(cluster) < min_cluster_lines:
            continue
        cluster_top = min(line.y0 for line in cluster)
        cluster_bottom = max(line.y0 for line in cluster)
        cluster_y_span = cluster_bottom - cluster_top
        if cluster_y_span / page_y_span < config.min_column_y_span_ratio:
            continue
        date_like_ratio = sum(1 for line in cluster if _looks_like_date_range(line.text)) / len(cluster)
        if date_like_ratio >= 0.5 and len(cluster) < max(min_cluster_lines * 2, 10):
            continue
        widths = [line.width for line in cluster if line.width > 0]
        median_width = statistics.median(widths) if widths else 0.0
        wide_ratio = (
            sum(1 for width in widths if width >= page_span * 0.22) / len(widths)
            if widths else 0.0
        )
        if (
            median_width < page_span * 0.24
            and wide_ratio < 0.35
            and not _cluster_is_sidebar_candidate(cluster)
        ):
            continue
        dense_clusters.append((statistics.median(line.x0 for line in cluster), cluster))

    if len(dense_clusters) < 2:
        return 1, []

    min_gap = max(
        config.x_col_gap * 3,
        config.min_column_gap,
        page_span * config.min_column_gap_ratio,
    )

    dense_clusters.sort(key=lambda item: item[0])
    boundaries: List[float] = []
    for idx in range(len(dense_clusters) - 1):
        left_anchor = dense_clusters[idx][0]
        right_anchor = dense_clusters[idx + 1][0]
        gap = right_anchor - left_anchor
        if gap >= min_gap:
            boundaries.append((left_anchor + right_anchor) / 2.0)

    if not boundaries:
        return 1, []

    num_cols = len(boundaries) + 1
    return num_cols, boundaries


def assign_columns_improved(
    lines: List[Line], boundaries: List[float]
) -> Dict[int, int]:
    line_col: Dict[int, int] = {}
    for line in lines:
        col = 0
        for b in sorted(boundaries):
            if line.x0 >= b:
                col += 1
        line_col[id(line)] = col
    return line_col


def reconstruct_reading_order(lines: List[Line], config: ParserConfig) -> List[Line]:
    page_lines: Dict[int, List[Line]] = defaultdict(list)
    for ln in lines:
        page_lines[ln.page].append(ln)

    ordered: List[Line] = []

    for page_num in sorted(page_lines.keys()):
        p_lines = page_lines[page_num]
        num_cols, boundaries = detect_columns_improved(p_lines, config)

        if num_cols <= 1 or not boundaries:
            p_lines.sort(key=lambda l: (l.y0, l.x0))
            ordered.extend(p_lines)
            continue

        line_col = assign_columns_improved(p_lines, boundaries)

        col_buckets: Dict[int, List[Line]] = defaultdict(list)
        for ln in p_lines:
            col_buckets[line_col.get(id(ln), 0)].append(ln)

        max_col = max(col_buckets.keys())
        right_lines = col_buckets.get(max_col, [])
        is_sidebar = _is_label_sidebar(right_lines)

        if is_sidebar and config.anchor_sidebar_headers and num_cols == 2:
            left_lines = sorted(col_buckets.get(0, []), key=lambda l: (l.y0, l.x0))
            right_lines_sorted = sorted(right_lines, key=lambda l: (l.y0, l.x0))
            ordered.extend(_interleave_sidebar(left_lines, right_lines_sorted))
        else:
            for col_idx in sorted(col_buckets.keys()):
                col_lines = sorted(col_buckets[col_idx], key=lambda l: (l.y0, l.x0))
                ordered.extend(col_lines)

    return ordered


def _is_label_sidebar(lines: List[Line]) -> bool:
    if len(lines) < 3:
        return False
    label_count = 0
    candidate_count = 0
    date_like_count = 0
    for ln in lines:
        words = ln.text.split()
        if not words:
            continue
        if _looks_like_date_range(ln.text):
            date_like_count += 1
            continue
        candidate_count += 1
        is_short = len(words) <= 5
        alpha = [c for c in ln.text if c.isalpha()]
        caps_ratio = sum(1 for c in alpha if c.isupper()) / len(alpha) if alpha else 0
        is_caps_or_bold = caps_ratio >= 0.7 or ln.is_bold
        if is_short and is_caps_or_bold:
            label_count += 1
    if candidate_count == 0:
        return False
    if date_like_count / max(len(lines), 1) >= 0.4:
        return False
    return label_count / candidate_count >= 0.6


def _interleave_sidebar(
    left_lines: List[Line], sidebar_lines: List[Line]
) -> List[Line]:
    if not sidebar_lines:
        return left_lines
    if not left_lines:
        return sidebar_lines

    result: List[Line] = []
    sidebar_idx = 0
    n_sidebar = len(sidebar_lines)

    for left_ln in left_lines:
        while sidebar_idx < n_sidebar:
            s = sidebar_lines[sidebar_idx]
            if s.y0 <= left_ln.y0 + 5:
                result.append(s)
                sidebar_idx += 1
            else:
                break
        result.append(left_ln)

    result.extend(sidebar_lines[sidebar_idx:])
    return result


def merge_lines_into_blocks(lines: List[Line], config: ParserConfig) -> List[Block]:
    if not lines:
        return []

    line_heights = []
    for ln in lines:
        if ln.words:
            h = max(w.y1 for w in ln.words) - min(w.y0 for w in ln.words)
            if h > 0:
                line_heights.append(h)
    avg_line_height = statistics.mean(line_heights) if line_heights else 12.0

    gap_threshold = avg_line_height * config.block_gap_multiplier

    blocks: List[Block] = []
    current_block = Block(lines=[lines[0]])
    prev_line = lines[0]

    for ln in lines[1:]:
        page_changed = ln.page != prev_line.page
        y_gap = ln.y0 - (prev_line.y0 + avg_line_height)
        x_shift = abs(ln.x0 - prev_line.x0)
        header_like = _looks_like_header_line(ln, config)

        start_new = (
            page_changed
            or header_like
            or y_gap > gap_threshold
            or (x_shift > config.x_col_gap * 2 and y_gap > avg_line_height)
        )

        if start_new:
            blocks.append(current_block)
            current_block = Block(lines=[ln])
        else:
            current_block.lines.append(ln)
        prev_line = ln

    blocks.append(current_block)
    return blocks


SECTION_KEYWORDS = {
    # Summary / intro
    "SUMMARY",
    "PROFESSIONAL SUMMARY",
    "CAREER SUMMARY",
    "EXECUTIVE SUMMARY",
    "PROFILE",
    "PROFESSIONAL PROFILE",
    "PERSONAL PROFILE",
    "ABOUT",
    "ABOUT ME",
    "OBJECTIVE",
    "CAREER OBJECTIVE",
    "PROFESSIONAL OBJECTIVE",
    "PERSONAL STATEMENT",
    "OVERVIEW",

    # Experience
    "EXPERIENCE",
    "WORK EXPERIENCE",
    "PROFESSIONAL EXPERIENCE",
    "EMPLOYMENT",
    "EMPLOYMENT HISTORY",
    "WORK HISTORY",
    "CAREER HISTORY",
    "RELEVANT EXPERIENCE",
    "INDUSTRY EXPERIENCE",
    "INTERNSHIP EXPERIENCE",
    "FREELANCE EXPERIENCE",

    # Education
    "EDUCATION",
    "ACADEMIC",
    "ACADEMIC BACKGROUND",
    "ACADEMIC HISTORY",
    "EDUCATIONAL BACKGROUND",
    "EDUCATIONAL HISTORY",
    "EDUCATION AND TRAINING",
    "QUALIFICATIONS",
    "ACADEMIC QUALIFICATIONS",
    "EDUCATIONAL QUALIFICATIONS",

    # Skills / technologies
    "SKILLS",
    "TECHNICAL SKILLS",
    "SOFT SKILLS",
    "CORE SKILLS",
    "KEY SKILLS",
    "RELEVANT SKILLS",
    "TRANSFERABLE SKILLS",
    "COMPETENCIES",
    "CORE COMPETENCIES",
    "KEY COMPETENCIES",
    "TECHNICAL COMPETENCIES",
    "STRENGTHS",
    "EXPERTISE",
    "AREAS OF EXPERTISE",
    "TECHNICAL EXPERTISE",
    "TECHNOLOGIES",
    "TOOLS",
    "TOOLS AND TECHNOLOGIES",
    "SKILLS AND TOOLS",
    "FRAMEWORKS",
    "LIBRARIES",
    "FRAMEWORKS AND LIBRARIES",
    "TECH STACK",
    "STACK",
    "PROGRAMMING LANGUAGES",
    "LANGUAGES AND TOOLS",
    "TECHNOLOGIES AND SKILLS",
    "TECHNOLOGIES AND SKILS",

    # Projects
    "PROJECTS",
    "PROJECT EXPERIENCE",
    "PERSONAL PROJECTS",
    "ACADEMIC PROJECTS",
    "KEY PROJECTS",
    "SELECTED PROJECTS",
    "FEATURED PROJECTS",
    "PROJECT HIGHLIGHTS",
    "RESEARCH PROJECTS",
    "CAPSTONE PROJECT",
    "CAPSTONE PROJECTS",
    "GRADUATION PROJECT",
    "GRADUATION PROJECTS",

    # Certifications / courses / training
    "CERTIFICATIONS",
    "CERTIFICATION",
    "CERTIFICATES",
    "CERTIFICATE",
    "LICENSES",
    "LICENSE",
    "COURSES",
    "TRAINING",
    "TRAININGS",
    "COURSES AND TRAINING",
    "COURSES & TRAINING",
    "INTERNSHIPS",
    "COURSES AND INTERNSHIPS",
    "COURSES & INTERNSHIPS",
    "INTERNSHIPS AND TRAINING",
    "TRAINING AND COURSES",
    "TRAINING & COURSES",
    "WORKSHOPS",
    "SEMINARS",

    # Achievements / awards
    "ACHIEVEMENTS",
    "ACCOMPLISHMENTS",
    "KEY ACHIEVEMENTS",
    "NOTABLE ACHIEVEMENTS",
    "AWARDS",
    "HONORS",
    "HONOURS",
    "DISTINCTIONS",
    "RECOGNITION",
    "SCHOLARSHIPS",

    # Publications / research
    "PUBLICATIONS",
    "RESEARCH",
    "RESEARCH EXPERIENCE",
    "PAPERS",
    "CONFERENCES",
    "PRESENTATIONS",

    # Languages
    "LANGUAGE",
    "LANGUAGES",
    "LANGUAGE SKILLS",

    # Activities / leadership / volunteering
    "ACTIVITIES",
    "STUDENT ACTIVITIES",
    "EXTRACURRICULAR ACTIVITIES",
    "EXTRA CURRICULAR ACTIVITIES",
    "CAMPUS ACTIVITIES",
    "LEADERSHIP",
    "LEADERSHIP EXPERIENCE",
    "POSITIONS OF RESPONSIBILITY",
    "VOLUNTEER",
    "VOLUNTEERING",
    "VOLUNTEER EXPERIENCE",
    "COMMUNITY SERVICE",

    # Contact / personal info
    "CONTACT",
    "CONTACT INFORMATION",
    "PERSONAL DETAILS",
    "PERSONAL INFORMATION",
    "DETAILS",
    "REFERENCES",
    "REFERENCE",

    # Other common sections
    "INTERESTS",
    "HOBBIES",
    "HOBBIES AND INTERESTS",
    "ADDITIONAL INFORMATION",
    "EXTRA INFORMATION",
    "MEMBERSHIPS",
    "AFFILIATIONS",
    "PORTFOLIO",
}


INLINE_SUBSECTION_KEYWORDS = {
    "PROGRAMMING LANGUAGES",
    "DATABASES",
    "FRAMEWORKS",
    "LIBRARIES",
    "FRAMEWORKS AND LIBRARIES",
    "CONCEPTS",
    "TOOLS",
    "TOOLS AND TECHNOLOGIES",
    "SKILLS AND TOOLS",
    "TECH STACK",
    "STACK",
    "WEB DEVELOPMENT",
    "COMPETITIVE PROGRAMMING",
    "CLOUD AND INFRASTRUCTURE TOOLS",
    "CORE SKILLS",
    "KEY SKILLS",
    "SOFT SKILLS",
    "CORE COMPETENCIES",
    "KEY COMPETENCIES",
    "TECHNICAL COMPETENCIES",
    "TECHNICAL EXPERTISE",
    "AREAS OF EXPERTISE",
    "LANGUAGES AND TOOLS",
}


_STRIP_RE = re.compile(r"[:\-–—•·\s]+")


def _normalise_for_keyword(text: str) -> str:
    """Upper-case and strip leading/trailing decorators for keyword lookup."""
    return _STRIP_RE.sub(" ", text).strip().upper()


def _is_acronymish_text(text: str) -> bool:
    tokens = re.findall(r"[A-Za-z]+", text)
    return bool(tokens) and len(tokens) <= 4 and all(len(token) <= 3 for token in tokens)


def _is_inline_subsection_label(text: str) -> bool:
    normalised = _normalise_for_keyword(text)
    return normalised in INLINE_SUBSECTION_KEYWORDS


def _looks_like_header_line(line: Line, config: ParserConfig) -> bool:
    full_text = " ".join(line.text.split())
    words = full_text.split()
    if not words or len(words) > config.section_max_words:
        return False
    if _looks_like_date_range(full_text):
        return False
    if words[0] in BULLET_CHARS or any(ch in BULLET_CHARS for ch in full_text):
        return False

    normalised = _normalise_for_keyword(full_text)
    if _is_inline_subsection_label(full_text):
        return False
    if any(ch.isdigit() for ch in full_text) and normalised not in SECTION_KEYWORDS:
        return False
    if _is_acronymish_text(full_text) and normalised not in SECTION_KEYWORDS:
        return False
    if normalised == "TECHNOLOGIES" and ":" in full_text:
        return False
    if normalised in SECTION_KEYWORDS:
        return True

    alpha_chars = [c for c in full_text if c.isalpha()]
    if alpha_chars:
        caps_ratio = sum(1 for c in alpha_chars if c.isupper()) / len(alpha_chars)
        if caps_ratio >= config.section_min_caps_ratio:
            return True

    return False


def _is_section_header(block: Block, body_font_size: float, config: ParserConfig) -> bool:
    if not block.lines:
        return False
    first_line = block.lines[0]
    full_text = " ".join(first_line.text.split())
    words = full_text.split()

    if len(words) > config.section_max_words:
        return False
    if _looks_like_date_range(full_text):
        return False
    if words and (words[0] in BULLET_CHARS or any(ch in BULLET_CHARS for ch in full_text)):
        return False

    normalised = _normalise_for_keyword(full_text)
    if _is_inline_subsection_label(full_text):
        return False
    if _is_acronymish_text(full_text) and normalised not in SECTION_KEYWORDS:
        return False
    if normalised == "TECHNOLOGIES" and ":" in full_text:
        return False

    alpha_chars = [c for c in full_text if c.isalpha()]

    if alpha_chars:
        caps_ratio = sum(1 for c in alpha_chars if c.isupper()) / len(alpha_chars)
        if caps_ratio >= config.section_min_caps_ratio:
            if not any(ch.isdigit() for ch in full_text) or normalised in SECTION_KEYWORDS:
                return True
            
    if normalised in SECTION_KEYWORDS:
        return True

    if body_font_size > 0 and first_line.avg_font_size > 0:
        if first_line.avg_font_size >= body_font_size * config.section_font_size_ratio:
            return True
        
    if first_line.is_bold and len(block.lines) == 1 and len(words) <= 5:
        return True

    return False


def detect_section_headers(blocks: List[Block], config: ParserConfig) -> List[Block]:
    all_sizes = [
        w.font_size for b in blocks for l in b.lines
        for w in l.words if w.font_size > 0
    ]
    body_font_size = statistics.median(all_sizes) if all_sizes else 0.0
    for block in blocks:
        block.is_section_header = _is_section_header(block, body_font_size, config)
    return blocks


def deduplicate_blocks(blocks: List[Block]) -> List[Block]:
    seen_block_texts: set = set()
    deduped_blocks: List[Block] = []

    for block in blocks:
        seen_line_texts: set = set()
        unique_lines: List[Line] = []
        for ln in block.lines:
            key = ln.text.strip().lower()
            if key and key not in seen_line_texts:
                seen_line_texts.add(key)
                unique_lines.append(ln)
        block.lines = unique_lines

        if not block.lines:
            continue

        block_key = block.text.strip().lower()[:200] 
        if block_key and block_key in seen_block_texts:
            continue
        if block_key:
            seen_block_texts.add(block_key)
        deduped_blocks.append(block)

    return deduped_blocks


def reorder_misplaced_headers(blocks: List[Block]) -> List[Block]:
    if len(blocks) < 3:
        return blocks

    reordered = list(blocks)
    changed = True
    max_passes = 5
    passes = 0

    while changed and passes < max_passes:
        changed = False
        passes += 1
        i = 1
        while i < len(reordered):
            curr = reordered[i]
            prev = reordered[i - 1]

            if curr.is_section_header and not prev.is_section_header:
                if i >= 2 and reordered[i - 2].is_section_header:
                    prev_last_y = max(line.y0 for line in prev.lines) if prev.lines else float("-inf")
                    curr_first_y = curr.lines[0].y0 if curr.lines else float("inf")
                    same_page = (
                        bool(prev.lines) and bool(curr.lines)
                        and prev.lines[0].page == curr.lines[0].page
                    )
                    if same_page and curr_first_y <= prev_last_y + 5:
                        reordered.pop(i)
                        reordered.insert(i - 1, curr)
                        changed = True
            i += 1

    return reordered


BULLET_CHARS = {"•", "·", "◦", "▪", "▸", "►", "→", "–", "●", "*", "-", "○"}
_HYPHEN_LINE_RE = re.compile(r"(\w)-\s*\n\s*(\w)")
_MULTI_SPACE_RE = re.compile(r" {2,}")
_ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060\ufeff]")
_DECORATION_ONLY_RE = re.compile(r"^[\u0300-\u036f\u064b-\u065f\u0670]+$")
_TRAILING_BULLET_RE = re.compile(r"\s+[•\u2022\uf0b7]\s*$")


def _is_bullet_only_line(text: str) -> bool:
    stripped = text.strip()
    if not stripped or len(stripped) > 3:
        return False
    return not any(ch.isalnum() for ch in stripped)


def _should_drop_bullet_only_line(next_line: str) -> bool:
    stripped = next_line.strip()
    if not stripped:
        return True
    if _looks_like_date_range(stripped):
        return True
    normalised = _normalise_for_keyword(stripped)
    return normalised in SECTION_KEYWORDS


def clean_text(text: str, config: ParserConfig) -> str:
    if config.hyphen_join:
        text = _HYPHEN_LINE_RE.sub(r"\1\2", text)
    lines = text.split("\n")
    cleaned = []
    for line in lines:
        line = _ZERO_WIDTH_RE.sub("", line)
        line = _MULTI_SPACE_RE.sub(" ", line).strip()
        line = _TRAILING_BULLET_RE.sub("", line)
        if line and _DECORATION_ONLY_RE.fullmatch(line):
            continue
        cleaned.append(line)
    merged: List[str] = []
    idx = 0
    while idx < len(cleaned):
        line = cleaned[idx]
        if _is_bullet_only_line(line) and idx + 1 < len(cleaned):
            next_line = cleaned[idx + 1].strip()
            if next_line:
                if _should_drop_bullet_only_line(next_line):
                    idx += 1
                    continue
                merged.append(f"{line} {next_line}".strip())
                idx += 2
                continue
        if _is_bullet_only_line(line):
            idx += 1
            continue
        merged.append(line)
        idx += 1
    text = "\n".join(merged)
    max_nl = "\n" * (config.max_blank_lines + 1)
    replacement = "\n" * config.max_blank_lines
    while max_nl in text:
        text = text.replace(max_nl, replacement)
    return text.strip()


def blocks_to_text(blocks: List[Block], config: ParserConfig) -> str:
    parts: List[str] = []
    for block in blocks:
        if not block.lines:
            continue
        if block.is_section_header:
            header_text = block.lines[0].text.strip().upper()
            separator = "─" * min(len(header_text) + 4, 60)
            parts.append(f"\n{separator}")
            parts.append(f"  {header_text}")
            parts.append(f"{separator}")
            body_lines = block.lines[1:]
        else:
            body_lines = block.lines
        idx = 0
        while idx < len(body_lines):
            row_lines = [body_lines[idx]]
            row_y = body_lines[idx].y0
            row_page = body_lines[idx].page
            look_ahead = idx + 1
            while look_ahead < len(body_lines):
                candidate = body_lines[look_ahead]
                if candidate.page != row_page or abs(candidate.y0 - row_y) > 1.5:
                    break
                row_lines.append(candidate)
                look_ahead += 1

            row_lines.sort(key=lambda line: line.x0)
            row_texts = []
            for line in row_lines:
                raw_text = line.text.strip()
                cleaned_text = _TRAILING_BULLET_RE.sub("", raw_text).strip()
                if cleaned_text and not _is_bullet_only_line(cleaned_text):
                    row_texts.append(cleaned_text)
            if row_texts:
                line_text = " | ".join(row_texts)
                first_word = line_text.split()[0] if line_text else ""
                if first_word in BULLET_CHARS:
                    parts.append(f"  {line_text}")
                else:
                    parts.append(line_text)
            idx = look_ahead
        parts.append("")
    return clean_text("\n".join(parts), config)


def score_extraction(words: List[Word], raw_text: str, config: ParserConfig) -> float:
    if not words:
        return 0.0
    score = 100.0
    single_chars = sum(1 for w in words if len(w.text) == 1 and w.text.isalpha())
    broken_ratio = single_chars / len(words)
    score -= broken_ratio * 40 * config.broken_word_penalty
    double_spaces = raw_text.count("  ")
    space_ratio = double_spaces / max(len(raw_text), 1)
    score -= space_ratio * 100 * config.spacing_penalty
    avg_len = statistics.mean(len(w.text) for w in words)
    if 4 <= avg_len <= 9:
        score += config.coherence_bonus
    elif avg_len < 2:
        score -= 20
    if len(words) < 50:
        score -= 20
    elif len(words) > 200:
        score += 5
    has_sections = any(kw in raw_text.upper() for kw in SECTION_KEYWORDS)
    if has_sections:
        score += config.coherence_bonus
    spaced_caps_lines = sum(
        1 for line in raw_text.splitlines()
        if SPACED_CAPS_LINE_RE.match(line.strip())
    )
    score -= spaced_caps_lines * 8
    return max(0.0, min(100.0, score))


def choose_best_result(results: List[ExtractionResult]) -> ExtractionResult:
    valid = [r for r in results if r.words]
    if not valid:
        raise RuntimeError("All extractors returned empty output.")
    return max(valid, key=lambda r: r.quality_score)


def run_pipeline(pdf_path: str, config: Optional[ParserConfig] = None) -> Dict[str, Any]:
    if config is None:
        config = CONFIG

    pdf_path = str(pdf_path)
    pdf_type = detect_pdf_type(pdf_path)

    results: List[ExtractionResult] = []

    if pdf_type == "scanned":
        ocr_words = extract_with_ocr(pdf_path, config)
        results.append(ExtractionResult(
            words=ocr_words, lines=[], blocks=[],
            raw_text="", extractor="OCR (Tesseract)",
        ))
    else:
        extractors = [
            ("Poppler bbox", extract_with_poppler),
            ("pdfplumber", extract_with_pdfplumber),
            ("PyMuPDF",    extract_with_pymupdf),
            ("pdfminer",   extract_with_pdfminer),
        ]
        for name, fn in extractors:
            try:
                words = fn(pdf_path, config)
                if words:
                    results.append(ExtractionResult(
                        words=words, lines=[], blocks=[],
                        raw_text="", extractor=name,
                    ))
            except Exception as exc:
                logging.warning(f"Extractor {name} failed: {exc}")

    if not results:
        raise RuntimeError("No extractor produced output.")

    for result in results:
        try:
            result.lines = group_words_into_lines(result.words, config.y_tolerance)
            result.lines = split_lines_on_large_gaps(result.lines, config)
            result.lines = reconstruct_reading_order(result.lines, config)
            result.blocks = merge_lines_into_blocks(result.lines, config)
            result.blocks = detect_section_headers(result.blocks, config)
            if config.deduplicate_lines:
                result.blocks = deduplicate_blocks(result.blocks)
            result.blocks = reorder_misplaced_headers(result.blocks)
            result.raw_text = blocks_to_text(result.blocks, config)
            result.quality_score = score_extraction(result.words, result.raw_text, config)
        except Exception as exc:
            logging.warning(f"Layout pipeline failed for {result.extractor}: {exc}")
            result.quality_score = 0.0

    best = choose_best_result(results)

    page_count = 0
    if HAS_PYMUPDF:
        try:
            doc = fitz.open(pdf_path)
            page_count = len(doc)
            doc.close()
        except Exception:
            pass

    return {
        "text": best.raw_text,
        "words": best.words,
        "lines": best.lines,
        "blocks": best.blocks,
        "extractor": best.extractor,
        "quality_score": best.quality_score,
        "page_count": page_count,
    }


def _resolve_cli_pdf_path(argv: List[str]) -> str:
    if len(argv) >= 2:
        return argv[1]

    pdf_name = "_Ahmed Yaseen cv .pdf"
    default_candidates = [
        Path(pdf_name),
        Path("CV") / pdf_name,
    ]

    for candidate in default_candidates:
        if candidate.exists():
            return str(candidate)

    raise SystemExit(f"Usage: cv_rawtext.py <pdf_path> (default file not found: {pdf_name})")


if __name__ == "__main__":
    PDF_PATH = _resolve_cli_pdf_path(sys.argv)
    result = run_pipeline(PDF_PATH)
    print(result["text"])

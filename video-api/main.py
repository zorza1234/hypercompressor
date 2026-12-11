import ipaddress
import os
import re
import shutil
import socket
import subprocess
import tempfile
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlencode, urlparse

import httpx
import yt_dlp
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="HyperCompressor Video API", version="1.0.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
origins = ["*"] if raw_origins == "*" else [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MAX_STREAM_BYTES = 250 * 1024 * 1024  # Protect Render free-tier memory/ephemeral disk


class ExtractRequest(BaseModel):
    url: str


def validate_public_url(raw_url: str) -> str:
    url = (raw_url or "").strip()
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Please enter a valid http(s) video URL.")

    host = (parsed.hostname or "").strip().lower()
    if not host or host in ("localhost", "0.0.0.0") or host.endswith(".local"):
        raise HTTPException(status_code=400, detail="Unsupported or private host URL.")

    try:
        infos = socket.getaddrinfo(host, None)
        for info in infos:
            ip_str = info[4][0].split("%")[0]
            ip_obj = ipaddress.ip_address(ip_str)
            if (
                ip_obj.is_private
                or ip_obj.is_loopback
                or ip_obj.is_link_local
                or ip_obj.is_multicast
                or ip_obj.is_reserved
            ):
                raise HTTPException(status_code=400, detail="Private or internal network addresses are not allowed.")
    except HTTPException:
        raise
    except socket.gaierror:
        raise HTTPException(status_code=400, detail="Could not resolve that video domain.")

    return url


def format_duration(seconds: Any) -> str:
    if seconds is None:
        return ""
    try:
        total = max(0, int(round(float(seconds))))
    except (TypeError, ValueError):
        return ""
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def safe_filename(title: str, ext: str = "mp4") -> str:
    clean = re.sub(r"[^a-zA-Z0-9._-]+", "-", (title or "video")).strip("-._")
    clean = clean[:64] or "video"
    return f"{clean}.{ext}"


def build_ydl_opts() -> dict[str, Any]:
    opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "noplaylist": True,
        "extract_flat": False,
        "socket_timeout": 20,
    }
    cookie_path = os.getenv("YTDLP_COOKIES_FILE", "").strip()
    if cookie_path and os.path.exists(cookie_path):
        opts["cookiefile"] = cookie_path
    return opts


def is_ip_bound_host(url: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    return "googlevideo.com" in host


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "ffmpeg": bool(shutil.which("ffmpeg")),
    }


@app.post("/extract")
def extract_video(body: ExtractRequest, request: Request) -> dict[str, Any]:
    url = validate_public_url(body.url)

    try:
        with yt_dlp.YoutubeDL(build_ydl_opts()) as ydl:
            info = ydl.extract_info(url, download=False)
    except yt_dlp.utils.DownloadError as exc:
        msg = str(exc)
        if "DRM" in msg.upper():
            raise HTTPException(status_code=422, detail="This video uses DRM protection and cannot be downloaded.")
        if "Sign in" in msg or "login" in msg.lower():
            raise HTTPException(
                status_code=422,
                detail="This link requires account sign-in or rate-limit verification on the platform side.",
            )
        raise HTTPException(status_code=422, detail="Could not extract this video URL. Check that the post is public.")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Extraction error: {type(exc).__name__}")

    if not info:
        raise HTTPException(status_code=404, detail="No video metadata found at that URL.")

    if "entries" in info and info["entries"]:
        info = next((e for e in info["entries"] if e), None)
        if not info:
            raise HTTPException(status_code=404, detail="No playable video entry found.")

    title = info.get("title") or "Untitled Video"
    thumbnail = info.get("thumbnail") or ""
    duration = info.get("duration")
    raw_formats = info.get("formats") or []
    base_url = str(request.base_url).rstrip("/")
    has_ffmpeg = bool(shutil.which("ffmpeg"))

    candidates: list[dict[str, Any]] = []
    seen_heights: set[tuple[int, bool]] = set()

    # 1. Direct combined video+audio MP4 formats
    for f in raw_formats:
        f_url = f.get("url") or ""
        if not f_url.startswith(("http://", "https://")):
            continue
        vcodec = f.get("vcodec") or "none"
        acodec = f.get("acodec") or "none"
        ext = (f.get("ext") or "").lower()
        if vcodec == "none" or acodec == "none" or ext != "mp4":
            continue

        height = int(f.get("height") or 0)
        key = (height, False)
        if key in seen_heights and height > 0:
            continue
        seen_heights.add(key)

        fmt_id = str(f.get("format_id") or "")
        ip_locked = is_ip_bound_host(f_url)
        stream_qs = urlencode({"url": url, "format_id": fmt_id, "title": title})
        stream_url = f"{base_url}/stream?{stream_qs}"

        quality_text = f"{height}p" if height else (f.get("format_note") or "Standard")
        candidates.append(
            {
                "format_id": fmt_id,
                "height": height,
                "quality": quality_text,
                "label": f"{quality_text} MP4" + (" (Streamed)" if ip_locked else " (Direct MP4)"),
                "ext": "mp4",
                "filesize": f.get("filesize") or f.get("filesize_approx"),
                "url": stream_url if ip_locked else f_url,
                "direct_url": None if ip_locked else f_url,
                "stream_url": stream_url,
                "needs_stream": ip_locked,
            }
        )

    # 2. If ffmpeg is available and video-only MP4s exist (e.g. YouTube 720p/1080p HD), offer merged stream links
    has_audio = any((f.get("acodec") or "none") != "none" and (f.get("vcodec") or "none") == "none" for f in raw_formats)
    if has_ffmpeg and has_audio:
        for f in raw_formats:
            vcodec = f.get("vcodec") or "none"
            acodec = f.get("acodec") or "none"
            ext = (f.get("ext") or "").lower()
            height = int(f.get("height") or 0)
            if vcodec == "none" or acodec != "none" or ext != "mp4" or height < 480 or height > 1080:
                continue
            if (height, False) in seen_heights or (height, True) in seen_heights:
                continue
            seen_heights.add((height, True))

            fmt_id = f"{f.get('format_id')}+bestaudio[ext=m4a]/best[ext=mp4]"
            stream_qs = urlencode({"url": url, "format_id": fmt_id, "title": title})
            stream_url = f"{base_url}/stream?{stream_qs}"
            candidates.append(
                {
                    "format_id": fmt_id,
                    "height": height,
                    "quality": f"{height}p HD",
                    "label": f"{height}p HD MP4 (With Audio)",
                    "ext": "mp4",
                    "filesize": f.get("filesize") or f.get("filesize_approx"),
                    "url": stream_url,
                    "direct_url": None,
                    "stream_url": stream_url,
                    "needs_stream": True,
                }
            )

    # Fallback: single top-level playable URL if formats array omitted details
    if not candidates and info.get("url", "").startswith(("http://", "https://")):
        direct = info["url"]
        ip_locked = is_ip_bound_host(direct)
        stream_qs = urlencode({"url": url, "format_id": "best", "title": title})
        stream_url = f"{base_url}/stream?{stream_qs}"
        candidates.append(
            {
                "format_id": "best",
                "height": int(info.get("height") or 0),
                "quality": "Best",
                "label": "Best Available MP4",
                "ext": "mp4",
                "filesize": info.get("filesize") or info.get("filesize_approx"),
                "url": stream_url if ip_locked else direct,
                "direct_url": None if ip_locked else direct,
                "stream_url": stream_url,
                "needs_stream": ip_locked,
            }
        )

    candidates.sort(key=lambda item: (item["height"], not item["needs_stream"]), reverse=True)

    return {
        "title": title,
        "thumbnail": thumbnail,
        "duration": duration,
        "duration_text": format_duration(duration),
        "platform": info.get("extractor_key") or "Video",
        "webpage_url": info.get("webpage_url") or url,
        "formats": candidates[:8],
    }


@app.get("/stream")
async def stream_video(
    url: str = Query(..., min_length=8),
    format_id: str = Query("best[ext=mp4]/best"),
    title: str = Query("video"),
) -> StreamingResponse:
    clean_url = validate_public_url(url)
    if not re.match(r"^[a-zA-Z0-9_+/\[\]=.,-]+$", format_id):
        raise HTTPException(status_code=400, detail="Invalid format selector.")

    filename = safe_filename(title, "mp4")

    # Fast zero-disk proxy when requesting a single format without '+' merge
    if "+" not in format_id:
        try:
            with yt_dlp.YoutubeDL(build_ydl_opts()) as ydl:
                info = ydl.extract_info(clean_url, download=False)
            fmts = info.get("formats") or []
            chosen = next((f for f in fmts if str(f.get("format_id")) == format_id), None)
            media_url = (chosen or info).get("url")
            if media_url and media_url.startswith(("http://", "https://")):
                headers = (chosen or info).get("http_headers") or {}

                async def proxy_iter():
                    async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
                        async with client.stream("GET", media_url, headers=headers) as resp:
                            if resp.status_code >= 400:
                                raise HTTPException(status_code=502, detail="Upstream video stream refused request.")
                            async for chunk in resp.aiter_bytes(chunk_size=65536):
                                yield chunk

                return StreamingResponse(
                    proxy_iter(),
                    media_type="video/mp4",
                    headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"},
                )
        except HTTPException:
            raise
        except Exception:
            pass  # Fall through to ffmpeg/yt-dlp temp merge if direct proxy needs it

    # Merged stream path (requires ffmpeg installed in container)
    tmpdir = tempfile.mkdtemp(prefix="hc_vid_")
    out_template = str(Path(tmpdir) / "output.%(ext)s")
    cmd = [
        "yt-dlp",
        "--no-playlist",
        "--no-warnings",
        "--max-filesize",
        f"{MAX_STREAM_BYTES // (1024 * 1024)}M",
        "-f",
        format_id,
        "--merge-output-format",
        "mp4",
        "-o",
        out_template,
        clean_url,
    ]
    proc = await run_in_threadpool(subprocess.run, cmd, capture_output=True, text=True, timeout=120)
    files = list(Path(tmpdir).glob("output.*"))
    if proc.returncode != 0 or not files:
        shutil.rmtree(tmpdir, ignore_errors=True)
        raise HTTPException(status_code=422, detail="Could not stream/merge this format.")

    target_file = files[0]

    def file_iter():
        try:
            with open(target_file, "rb") as fh:
                while chunk := fh.read(65536):
                    yield chunk
        finally:
            shutil.rmtree(tmpdir, ignore_errors=True)

    return StreamingResponse(
        file_iter(),
        media_type="video/mp4",
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}",
            "Content-Length": str(target_file.stat().st_size),
        },
    )

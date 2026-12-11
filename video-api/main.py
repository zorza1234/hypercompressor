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
    expose_headers=["Content-Length", "Content-Disposition"],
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


def get_cookies_file() -> str | None:
    candidates = [
        os.getenv("YTDLP_COOKIES_FILE", "").strip(),
        "/etc/secrets/cookies.txt",
    ]
    for path in candidates:
        if path and os.path.exists(path):
            tmp_cookie = Path(tempfile.gettempdir()) / "hc_ytdlp_cookies.txt"
            try:
                if not tmp_cookie.exists() or os.path.getmtime(path) > os.path.getmtime(tmp_cookie):
                    shutil.copyfile(path, tmp_cookie)
                return str(tmp_cookie)
            except OSError:
                return path
    return None


def build_ydl_opts() -> dict[str, Any]:
    opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "noplaylist": True,
        "extract_flat": False,
        "socket_timeout": 20,
    }
    cookie_path = get_cookies_file()
    if cookie_path:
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
        "deno": bool(shutil.which("deno")),
        "cookies": bool(get_cookies_file()),
    }


@app.post("/extract")
def extract_video(body: ExtractRequest, request: Request) -> dict[str, Any]:
    url = validate_public_url(body.url)

    try:
        with yt_dlp.YoutubeDL(build_ydl_opts()) as ydl:
            info = ydl.extract_info(url, download=False)
    except yt_dlp.utils.DownloadError as exc:
        msg = re.sub(r"\x1b\[[0-9;]*m", "", str(exc)).strip()
        if "DRM" in msg.upper():
            raise HTTPException(status_code=422, detail="This video uses DRM protection and cannot be downloaded.")
        if "Sign in" in msg or "login" in msg.lower() or "bot" in msg.lower():
            raise HTTPException(
                status_code=422,
                detail="This link requires fresh account cookies or verification on the platform side.",
            )
        clean_reason = msg.splitlines()[-1][:220] if msg else "Could not extract this video URL."
        raise HTTPException(status_code=422, detail=f"Could not extract video: {clean_reason}")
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
    has_audio_only = any(
        (f.get("acodec") or "none") != "none" and (f.get("vcodec") or "none") == "none"
        for f in raw_formats
    )
    has_muxed_av = any(
        (f.get("vcodec") or "none") != "none" and (f.get("acodec") or "none") != "none"
        for f in raw_formats
    )

    candidates: list[dict[str, Any]] = []
    seen_heights: set[tuple[int, bool]] = set()
    short_title = title[:48]

    def make_stream_url(fmt_selector: str) -> str:
        qs = urlencode({"url": url, "format_id": fmt_selector, "title": short_title})
        return f"{base_url}/stream?{qs}"

    # 1. Direct progressive HTTP MP4 formats (non-HLS)
    for f in raw_formats:
        f_url = f.get("url") or ""
        if not f_url.startswith(("http://", "https://")):
            continue
        vcodec = f.get("vcodec") or "none"
        acodec = f.get("acodec") or "none"
        ext = (f.get("ext") or "").lower()
        protocol = (f.get("protocol") or "").lower()
        is_hls = "m3u8" in protocol or ".m3u8" in f_url.lower()
        if is_hls or vcodec in ("none", "images") or ext != "mp4":
            continue
        # Skip video-only tracks if separate audio or muxed tracks exist
        if acodec == "none" and (has_audio_only or has_muxed_av):
            continue

        height = int(f.get("height") or 0)
        key = (height, False)
        if key in seen_heights and height > 0:
            continue
        seen_heights.add(key)

        fmt_id = str(f.get("format_id") or "")
        ip_locked = is_ip_bound_host(f_url)
        stream_url = make_stream_url(fmt_id or "best[ext=mp4]/best")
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

    # 2. If ffmpeg is available: merged separate video+audio MP4s (YouTube/Reddit) AND HLS/m3u8 streams (Pinterest/etc.)
    if has_ffmpeg:
        for f in raw_formats:
            f_url = f.get("url") or ""
            vcodec = f.get("vcodec") or "none"
            acodec = f.get("acodec") or "none"
            ext = (f.get("ext") or "").lower()
            protocol = (f.get("protocol") or "").lower()
            is_hls = "m3u8" in protocol or ".m3u8" in f_url.lower()
            height = int(f.get("height") or 0)

            if vcodec in ("none", "images") or ext in ("mhtml", "jpg", "png", "webp"):
                continue

            if is_hls:
                if height > 1080:
                    continue
                if (height, False) in seen_heights or (height, True) in seen_heights:
                    continue
                seen_heights.add((height, True))
                base_id = str(f.get("format_id") or "best")
                fmt_id = f"{base_id}+bestaudio/best" if (acodec == "none" and has_audio_only) else base_id
                quality_text = f"{height}p" if height else (f.get("format_note") or "HD")
                stream_url = make_stream_url(fmt_id)
                candidates.append(
                    {
                        "format_id": fmt_id,
                        "height": height,
                        "quality": quality_text,
                        "label": f"{quality_text} MP4" + (" (With Audio)" if has_audio_only else ""),
                        "ext": "mp4",
                        "filesize": f.get("filesize") or f.get("filesize_approx"),
                        "url": stream_url,
                        "direct_url": None,
                        "stream_url": stream_url,
                        "needs_stream": True,
                    }
                )
            elif has_audio_only and acodec == "none" and ext == "mp4" and (360 <= height <= 1080):
                if (height, False) in seen_heights or (height, True) in seen_heights:
                    continue
                seen_heights.add((height, True))
                fmt_id = f"{f.get('format_id')}+bestaudio[ext=m4a]/best[ext=mp4]/best"
                stream_url = make_stream_url(fmt_id)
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

    # 3. Fallback: single top-level playable URL or generic best MP4 selector
    if not candidates:
        direct = info.get("url") or ""
        if direct.startswith(("http://", "https://")) and ".m3u8" not in direct.lower():
            ip_locked = is_ip_bound_host(direct)
            stream_url = make_stream_url("best")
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
        elif has_ffmpeg and (raw_formats or direct):
            stream_url = make_stream_url("bestvideo+bestaudio/best")
            candidates.append(
                {
                    "format_id": "bestvideo+bestaudio/best",
                    "height": int(info.get("height") or 0),
                    "quality": "Best",
                    "label": "Best Available MP4 (Merged)",
                    "ext": "mp4",
                    "filesize": None,
                    "url": stream_url,
                    "direct_url": None,
                    "stream_url": stream_url,
                    "needs_stream": True,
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

    # Fast zero-disk proxy ONLY when requesting a progressive non-HLS single format without '+' merge
    if "+" not in format_id:
        try:
            with yt_dlp.YoutubeDL(build_ydl_opts()) as ydl:
                info = ydl.extract_info(clean_url, download=False)
            fmts = info.get("formats") or []
            chosen = next((f for f in fmts if str(f.get("format_id")) == format_id), None)
            media_url = (chosen or info).get("url") or ""
            protocol = ((chosen or info).get("protocol") or "").lower()
            is_hls = "m3u8" in protocol or ".m3u8" in media_url.lower()
            if not is_hls and media_url.startswith(("http://", "https://")):
                headers = (chosen or info).get("http_headers") or {}
                client = httpx.AsyncClient(follow_redirects=True, timeout=30.0)
                req = client.build_request("GET", media_url, headers=headers)
                resp = await client.send(req, stream=True)
                if resp.status_code >= 400:
                    await resp.aclose()
                    await client.aclose()
                    raise HTTPException(status_code=502, detail="Upstream video stream refused request.")

                resp_headers = {"Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"}
                if resp.headers.get("content-length"):
                    resp_headers["Content-Length"] = resp.headers["content-length"]

                async def proxy_iter():
                    try:
                        async for chunk in resp.aiter_bytes(chunk_size=65536):
                            yield chunk
                    finally:
                        await resp.aclose()
                        await client.aclose()

                return StreamingResponse(
                    proxy_iter(),
                    media_type="video/mp4",
                    headers=resp_headers,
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
        "--remux-video",
        "mp4",
        "-o",
        out_template,
    ]
    cookie_path = get_cookies_file()
    if cookie_path:
        cmd.extend(["--cookies", cookie_path])
    cmd.append(clean_url)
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

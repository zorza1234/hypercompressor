export const videoDownloaderHub = {
  slug: 'video-downloader',
  name: '100% Ad-Free Video Downloader Hub',
  title: '100% Ad-Free Video Downloader Online — YouTube, Instagram, X, TikTok & Reddit',
  headline: '100% ad-free\nvideo downloader.',
  description: 'Download public MP4 videos cleanly from YouTube, Instagram Reels, X (Twitter), TikTok, Reddit, Facebook and Pinterest—zero popups, no fake download buttons, Mobile Share & QR transfer.',
  intro: 'Paste any public video link and save MP4 files cleanly with zero popup ads, direct resolution options, iPhone/Android Share Sheet export and PC-to-Phone QR codes.',
  category: 'Video downloader',
  filterGroup: 'video',
  noAdsense: true,
  isVideoHub: true,
  placeholderUrl: 'https://www.youtube.com/watch?v=...',
  platformName: 'All Platforms',
  keywords: '100% ad free video downloader online youtube reels x twitter tiktok reddit facebook pinterest mp4 mobile qr',
  mode: 'videodl',
  related: ['youtube-video-downloader', 'instagram-video-downloader', 'pinterest-video-downloader', 'x-video-downloader'],
  help: [
    'Unlike ad-heavy video savers cluttered with fake download buttons and popups, this hub uses a clean single-input extractor built to return playable MP4 streams, iPhone/Android Share Sheet triggers, and scannable PC-to-Phone QR codes.',
    'For the fastest response, the extraction engine warms up automatically as soon as you open this page; if it starts from standby, the first request may take a few extra seconds while subsequent downloads load right away.'
  ],
  specs: {
    title: 'Supported platforms inside the 100% Ad-Free Video Downloader Hub',
    columns: ['Platform', 'Supported link types', 'Extra features'],
    rows: [
      ['YouTube & Shorts', 'Standard videos, Shorts & youtu.be links', 'Merged HD MP4 with audio + Phone QR'],
      ['Instagram', 'Public Reels, feed videos & clips', 'Direct MP4 save + iOS Share Sheet'],
      ['X (Twitter)', 'Tweets with video & GIFs (x.com / twitter.com)', 'Highest bitrate MP4 + zero watermarks'],
      ['TikTok', 'Public TikTok video links', 'Mobile & desktop MP4 export'],
      ['Reddit', 'Reddit posts & v.redd.it video with audio', 'Audio + video paired MP4 output'],
      ['Facebook', 'Public Facebook Watch & Reels links', 'Clean MP4 preview & download'],
      ['Pinterest', 'Video Pins, Idea Pins (Shorts) & pin.it links', 'Clean MP4 save + iPhone/Android Share']
    ]
  },
  faq: [
    ['Is this video downloader really 100% ad-free?','Yes. Video Downloader Hub pages carry zero ad scripts, zero pop-under redirects and zero fake download buttons.'],
    ['Why can the first video fetch take a few extra seconds?','When the extraction worker initializes from standby or merges HD audio and video streams, the initial lookup can take a brief moment. Subsequent links resolve rapidly.'],
    ['How do I save a video straight to my iPhone camera roll?','After fetching the video, tap Save / Share on Phone to launch the native iOS/Android Share Sheet, or scan the PC-to-Phone QR code with your phone camera.'],
    ['Can this download private or DRM-protected videos?','No. Only publicly accessible non-DRM media URLs can be extracted.']
  ]
};

export const videoPlatformPages = [
  {
    slug: 'youtube-video-downloader',
    name: 'YouTube Video Downloader',
    title: '100% Ad-Free YouTube Video & Shorts Downloader (HD MP4 + Audio)',
    headline: 'Ad-free YouTube\nvideo & Shorts saver.',
    description: '100% ad-free YouTube Video and YouTube Shorts downloader with HD MP4 audio+video support, Mobile Share Sheet and PC-to-Phone QR transfer.',
    intro: 'Paste a public YouTube or Shorts link below to preview the thumbnail and download clean MP4 video with audio—zero popups.',
    platformName: 'YouTube & Shorts',
    placeholderUrl: 'https://www.youtube.com/watch?v=... or https://youtube.com/shorts/...',
    keywords: '100% ad free youtube video downloader youtube shorts mp4 download with audio',
    related: ['video-downloader', 'instagram-video-downloader', 'x-video-downloader', 'reels-shorts-tiktok-safe-zone-checker'],
    help: [
      'YouTube separates HD video and audio tracks on higher resolutions. When our backend detects split streams, it automatically serves an ffmpeg-merged MP4 link with full audio.',
      'Editing Shorts for cross-posting afterward? Check caption & UI placement inside our Reels / Shorts / TikTok Safe-Zone Checker.'
    ],
    faq: [
      ['Does YouTube 720p/1080p MP4 include audio?','Yes. Our extraction server uses ffmpeg to pair video and audio cleanly into playable MP4 downloads.'],
      ['Can I download YouTube Shorts links too?','Yes. Paste either full /watch?v= URLs, youtu.be links, or /shorts/ URLs cleanly.']
    ]
  },
  {
    slug: 'instagram-video-downloader',
    name: 'Instagram Video & Reels Downloader',
    title: '100% Ad-Free Instagram Reels & Video Downloader Online (No Login)',
    headline: 'Ad-free Instagram\nReels downloader.',
    description: 'Save public Instagram Reels and feed videos in clean MP4 format—100% ad-free with iOS/Android Share Sheet and PC-to-Phone QR transfer.',
    intro: 'Save public Instagram Reels and video posts directly to your PC or phone with zero popups, watermarks or account logins.',
    platformName: 'Instagram Reels & Video',
    placeholderUrl: 'https://www.instagram.com/reel/...',
    keywords: '100% ad free instagram reels downloader video save mp4 iphone no login',
    related: ['video-downloader', 'tiktok-video-downloader', 'youtube-video-downloader', 'reels-shorts-tiktok-safe-zone-checker'],
    help: [
      'Copy the Share Link on any public Instagram Reel or video post, paste it above, and hit Enter to load MP4 quality options.',
      'On iPhone, tap Save / Share on Phone to open the iOS Share Sheet and save straight into Photos or Files without third-party apps.'
    ],
    faq: [
      ['Do I need to log into my Instagram account to use this?','No login is required here for public Reels and posts. Private account videos cannot be fetched.'],
      ['How do I transfer a Reel downloaded on PC to my iPhone?','Click Phone QR beside any MP4 format above and scan the generated QR code with your iPhone camera.']
    ]
  },
  {
    slug: 'x-video-downloader',
    name: 'X (Twitter) Video Downloader',
    title: '100% Ad-Free X (Twitter) Video Downloader — Save MP4 & GIFs',
    headline: 'Ad-free X / Twitter\nMP4 downloader.',
    description: 'Download X (Twitter) post videos and animated GIFs in crisp MP4 quality—100% ad-free, fast extraction, Mobile Share and QR code.',
    intro: 'Paste any public X or Twitter post link to extract original MP4 streams cleanly without redirects or ad clutter.',
    platformName: 'X (Twitter)',
    placeholderUrl: 'https://x.com/user/status/...',
    keywords: '100% ad free x video downloader twitter mp4 download gif save',
    related: ['video-downloader', 'reddit-video-downloader', 'youtube-video-downloader', 'instagram-video-downloader'],
    help: [
      'X posts often include multiple bitrate variants inside the stream playlist. Our extractor ranks them highest resolution first so you get the sharpest MP4 available.',
      'Works cleanly with both x.com and legacy twitter.com status links.'
    ],
    faq: [
      ['Can I save animated GIFs from X (Twitter)?','Yes. X serves GIFs internally as looping MP4 files, which extract and save cleanly via the downloader above.'],
      ['Does this work with both x.com and twitter.com links?','Yes. Both x.com and twitter.com status URLs are supported automatically.']
    ]
  },
  {
    slug: 'tiktok-video-downloader',
    name: 'TikTok Video Downloader',
    title: '100% Ad-Free TikTok Video Downloader Online — Clean MP4 & Phone QR',
    headline: 'Ad-free TikTok\nMP4 downloader.',
    description: 'Download public TikTok videos cleanly in MP4 format without ad popups, complete with iPhone/Android Share Sheet and PC-to-Phone QR code.',
    intro: 'Paste any public TikTok link (tiktok.com or vm.tiktok.com) to preview and save MP4 video straight to desktop or mobile.',
    platformName: 'TikTok',
    placeholderUrl: 'https://www.tiktok.com/@creator/video/...',
    keywords: '100% ad free tiktok video downloader mp4 mobile share qr',
    related: ['video-downloader', 'instagram-video-downloader', 'reels-shorts-tiktok-safe-zone-checker', 'youtube-video-downloader'],
    help: [
      'Both full desktop TikTok links and mobile share URLs work inside the single input field—hit Enter to extract playable MP4 streams.',
      'Repurposing vertical clips across Shorts and Reels? Verify safe subtitle placement using our Reels / Shorts / TikTok Safe-Zone Checker.'
    ],
    faq: [
      ['Can I save TikTok videos directly to Android or iPhone?','Yes. Tap Download MP4 directly on mobile or scan the PC-to-Phone QR code from your computer screen.'],
      ['Are there any popups or countdown timers?','Zero popups, zero ad banners and zero forced countdown timers—extraction starts right away.']
    ]
  },
  {
    slug: 'reddit-video-downloader',
    name: 'Reddit Video Downloader',
    title: '100% Ad-Free Reddit Video Downloader With Audio (MP4)',
    headline: 'Ad-free Reddit\nvideo with audio.',
    description: 'Download Reddit v.redd.it videos with sound merged cleanly into MP4—100% ad-free, no signup, instant Mobile Share & QR.',
    intro: 'Reddit stores video and audio in separate files. Paste a public Reddit post link below to save a single MP4 with full sound.',
    platformName: 'Reddit',
    placeholderUrl: 'https://www.reddit.com/r/.../comments/...',
    keywords: '100% ad free reddit video downloader with sound audio v.redd.it mp4',
    related: ['video-downloader', 'x-video-downloader', 'youtube-video-downloader', 'tiktok-video-downloader'],
    help: [
      'Saving a Reddit clip directly from browser dev tools often produces a silent video because Reddit separates DASH video and audio tracks.',
      'Our ffmpeg-equipped backend pairs the audio and video automatically into a standard MP4 ready for sharing on WhatsApp, Discord or mobile.'
    ],
    faq: [
      ['Why do normal Reddit video saves have no sound?','Reddit splits its streams into silent video plus separate audio tracks. This tool pairs both tracks when delivering MP4 files.'],
      ['Can I paste short redd.it or mobile share links?','Yes. Standard reddit.com post URLs and share links resolve directly.']
    ]
  },
  {
    slug: 'facebook-video-downloader',
    name: 'Facebook Video Downloader',
    title: '100% Ad-Free Facebook Video & Reels Downloader Online (MP4)',
    headline: 'Ad-free Facebook\nvideo & Reels saver.',
    description: 'Save public Facebook Watch videos and FB Reels in clean MP4 format—100% ad-free with zero popups, Mobile Share & Phone QR.',
    intro: 'Paste a public Facebook video, Watch or Reels URL below to extract HD/SD MP4 options without annoying redirect ads.',
    platformName: 'Facebook',
    placeholderUrl: 'https://www.facebook.com/watch/?v=...',
    keywords: '100% ad free facebook video downloader fb reels mp4 online',
    related: ['video-downloader', 'instagram-video-downloader', 'youtube-video-downloader', 'x-video-downloader'],
    help: [
      'Supports public facebook.com/watch, regular post video links, Reels and fb.watch short URLs.',
      'Remember that private group or friends-only Facebook videos require login access and cannot be fetched publicly.'
    ],
    faq: [
      ['Does this support Facebook Reels and fb.watch links?','Yes. Public Reels, Watch links and fb.watch share URLs are handled automatically.'],
      ['Why did a friend-only Facebook video fail?','Only publicly visible posts can be extracted by an external server without your private session cookies.']
    ]
  },
  {
    slug: 'pinterest-video-downloader',
    name: 'Pinterest Video & Shorts Downloader',
    title: '100% Ad-Free Pinterest Video, Idea Pins & Shorts Downloader (HD MP4)',
    headline: 'Ad-free Pinterest\nvideo & Idea Pins saver.',
    description: '100% ad-free Pinterest Video, Idea Pins and short video downloader in crisp MP4 format—supports pinterest.com and pin.it links with Phone QR.',
    intro: 'Paste any public Pinterest video pin, Idea Pin (short) or pin.it link below to download clean HD MP4 files with zero popup ads.',
    platformName: 'Pinterest Video & Shorts',
    placeholderUrl: 'https://www.pinterest.com/pin/... or https://pin.it/...',
    keywords: '100% ad free pinterest video downloader shorts idea pins pin.it mp4 online',
    related: ['video-downloader', 'instagram-video-downloader', 'tiktok-video-downloader', 'reels-shorts-tiktok-safe-zone-checker'],
    help: [
      'Both full pinterest.com/pin/... URLs and shortened pin.it share links from the Pinterest mobile app are supported.',
      'Vertical Idea Pins and video pins save cleanly as standard MP4 files ready for iPhone Photos, Android Gallery, or creative inspiration.'
    ],
    faq: [
      ['Can I download Pinterest Idea Pins and short videos?','Yes. Public Pinterest Video Pins, Idea Pins and short-form vertical clips extract as standard MP4 files.'],
      ['Do shortened pin.it mobile share links work?','Yes. Paste any pin.it link directly and hit Enter—our extractor resolves the pin and fetches available MP4 resolutions.']
    ]
  }
].map(p => ({
  ...p,
  category: 'Video downloader',
  filterGroup: 'video',
  noAdsense: true,
  mode: 'videodl'
}));

export const videoDownloaderPages = [videoDownloaderHub, ...videoPlatformPages];

export function videoDownloaderTool(p) {
  const activeSlug = p.slug;
  return `<section class="workspace vd-workspace" id="vd-tool" aria-label="100% Ad-Free Video Downloader">
  <div class="workspace-heading">
    <span class="step-label">01 / 100% AD-FREE VIDEO DOWNLOADER · ${p.platformName.toUpperCase()}</span>
    <span class="local-label"><span aria-hidden="true">●</span> Zero Ads · Zero Popups</span>
  </div>

  <div class="vd-hub-bar" aria-label="Platform switchers">
    <a href="/video-downloader"${activeSlug === 'video-downloader' ? ' aria-current="page"' : ''}>All Platforms Hub</a>
    ${videoPlatformPages.map(pl => `<a href="/${pl.slug}"${activeSlug === pl.slug ? ' aria-current="page"' : ''}>${pl.name.replace(/ Video.*Downloader$/, '')}</a>`).join('')}
  </div>

  <div id="vd-api-notice" class="vd-api-notice" hidden>
    <strong>Setup step remaining:</strong> Deploy the <code>video-api</code> folder on Render free tier and set <code>VIDEO_API_URL</code> in <code>assets/video-downloader.js</code> to your live <code>https://...onrender.com</code> URL.
  </div>

  <form id="vd-form" class="vd-form">
    <label for="vd-url" class="vd-input-label">
      <span>Paste video link (YouTube, Instagram, X, TikTok, Reddit, Facebook, Pinterest)</span>
      <small id="vd-detected">Auto-detects platform</small>
    </label>
    <div class="vd-input-row">
      <input id="vd-url" type="url" inputmode="url" autocomplete="off" placeholder="${p.placeholderUrl || 'https://...'}" required>
      <button type="button" class="secondary-button vd-paste-btn" id="vd-paste-btn" title="Paste link from clipboard">Paste</button>
      <button type="button" class="secondary-button vd-clear-btn" id="vd-clear-btn" title="Clear link">Clear</button>
    </div>
    <button type="submit" class="primary-button vd-submit" id="vd-submit">Get Download Links Free ↓</button>
  </form>

  <div id="vd-loader" class="vd-loader" hidden aria-live="polite">
    <span class="vd-spinner" aria-hidden="true"></span>
    <p id="vd-status" class="status" style="margin:0"></p>
  </div>
  <div id="vd-error" class="error" role="alert" hidden></div>

  <section id="vd-result" class="vd-result" tabindex="-1" hidden aria-label="Extracted video download options">
    <div class="vd-preview-card">
      <div class="vd-thumb-wrap">
        <img id="vd-thumb" alt="Video thumbnail preview" referrerpolicy="no-referrer">
      </div>
      <div class="vd-info">
        <span id="vd-meta" class="exclusive-badge">Video</span>
        <h2 id="vd-title">Video Title</h2>
        <div class="vd-mobile-actions" id="vd-primary-wrap" hidden>
          <a class="primary-button vd-dl-btn" id="vd-primary-dl" href="#" target="_blank" rel="noopener" download>Download MP4 Video ↓</a>
        </div>
        <div id="vd-formats" class="vd-formats"></div>
      </div>
    </div>

    <div id="vd-dl-progress" class="vd-dl-progress" hidden aria-live="polite">
      <div class="vd-dl-head">
        <strong id="vd-dl-label">Preparing MP4 download…</strong>
        <button type="button" class="secondary-button vd-cancel-btn" id="vd-dl-cancel">Cancel</button>
      </div>
      <div class="vd-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="vd-dl-bar-wrap">
        <div class="vd-progress-fill is-indeterminate" id="vd-dl-fill"></div>
      </div>
      <div class="vd-dl-stats">
        <span id="vd-dl-bytes">Waiting for server…</span>
        <span id="vd-dl-eta"></span>
      </div>
    </div>

    <div id="vd-qr-panel" class="vd-qr-panel">
      <div class="vd-qr-copy">
        <span class="step-label">PC-TO-PHONE INSTANT TRANSFER</span>
        <h3>Scan QR to save directly on your phone</h3>
        <p id="vd-qr-url">Point your iPhone or Android camera at this code to open and save the selected MP4 link.</p>
      </div>
      <div id="vd-qr-wrap" class="vd-qr-wrap" aria-label="QR code for direct video download"></div>
    </div>
  </section>

  ${p.isVideoHub ? `<div class="vd-directory">
    <span class="step-label">PLATFORM PAGES IN THIS HUB</span>
    <div class="vd-dir-grid">
      ${videoPlatformPages.map(pl => `<a class="vd-dir-card" href="/${pl.slug}"><strong>${pl.name}</strong><small>${pl.platformName} · 100% Ad-Free MP4</small></a>`).join('')}
    </div>
  </div>` : ''}
</section>`;
}

# Video Support Guide

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > Video Support

---

## Table of Contents

- [Introduction](#introduction)
- [Video Detection](#video-detection)
- [Adding a Video](#adding-a-video)
- [Rendering](#rendering)
- [Mixing Images and Videos](#mixing-images-and-videos)
- [Preparing Videos](#preparing-videos)
- [Common Issues](#common-issues)
- [See Also](#see-also)

---

## Introduction

Project pages can show videos next to images. Videos are **not stored in the repository**:
they are uploaded as assets of the GitHub release with tag `media` and referenced by their
download URL in the project's `images` list.

```yaml
# content/projects/interactive-corridor.md (frontmatter)
images:
  - src: /images/projects/interactive-corridor/demo.webp
    alt: "Interactive corridor demonstration showing responsive LED lighting and user interaction"
  - src: https://github.com/SimonStnn/website/releases/download/media/depth-effect.mp4
    alt: "Video demonstration of depth-sensing effects in the interactive corridor"
```

---

## Video Detection

There is no separate `videos` field. `isVideoFile()` in `lib/utils.ts` decides per item,
based on the extension (case-insensitive):

```typescript
export function isVideoFile(src: string): boolean {
  return (
    src.toLowerCase().endsWith(".mp4") ||
    src.toLowerCase().endsWith(".webm") ||
    src.toLowerCase().endsWith(".mov")
  );
}
```

The URL must end in the extension: a URL with a query string (`video.mp4?raw=1`) is not
detected and would be passed to `next/image`.

---

## Adding a Video

1. Prepare the file (see [Preparing Videos](#preparing-videos)).
2. On GitHub: Releases → `media` → Edit → attach the file → Update release.
3. Add the download URL to `images` in the project's frontmatter:
   `https://github.com/SimonStnn/website/releases/download/media/<file>.mp4`.
4. Check it with `npm run dev` on `/projects/<slug>`.

Use a unique, descriptive file name: all projects share the same `media` release.

---

## Rendering

`renderMediaContent()` in `app/projects/[slug]/page.tsx` renders a video item with the client component `AutoplayVideo`
(`components/autoplay-video.tsx`):

```tsx
<AutoplayVideo src={src} aria-label={alt} controls eager={isFirst} className={videoClasses}>
  Your browser does not support the video tag.
</AutoplayVideo>
```

- `AutoplayVideo` renders a muted, looping `<video playsInline>` and uses an
  `IntersectionObserver` to play it while at least half of it is visible and pause it
  otherwise. In the carousel only the active slide is visible, so the video on the current
  slide plays and the others stay paused.
- Only the **first** item preloads metadata (`eager`); every other video has
  `preload="none"` and downloads only once its slide is shown.
- Videos are always muted and looped; `controls` lets the visitor unmute or pause.
- It does not start by itself for visitors who prefer reduced motion, or after the visitor paused
  it.
- The `alt` is not an attribute of `<video>`: it is the `aria-label` and the caption below the
  slide.

---

## Mixing Images and Videos

- Items appear in the carousel in the order of `images`.
- Videos are skipped for previews: the project card and the Open Graph / JSON-LD image use
  the first non-video item (`getPrimaryImage()` in `lib/utils.ts`). Always include at least
  one image; otherwise the card shows a placeholder and `/images/og.jpg` is used.
- A video as first item starts playing on page load; put an image first if you do not want
  that.

---

## Preparing Videos

Keep videos short and small (H.264 MP4 plays everywhere). Example with FFmpeg:

```bash
ffmpeg -i input.mov -vcodec libx264 -crf 23 -preset slow -vf "scale=1280:-2" \
  -an -movflags +faststart output.mp4
```

`-an` drops the audio track (videos play muted anyway); `+faststart` lets playback start
before the whole file has downloaded.

---

## Common Issues

| Problem                          | Cause / fix                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------- |
| Video rendered as a broken image | URL does not end in `.mp4`, `.webm` or `.mov`.                                    |
| 404 on the video                 | Asset not attached to the `media` release, or file name differs (case-sensitive). |
| Video does not play in Safari    | Unsupported codec; re-encode to H.264 MP4.                                        |
| Video does not start by itself   | It only plays while at least half of it is visible; not with reduced motion.      |

---

## See Also

- [Image Handling Guide](./08-image-handling.md) - General media handling
- [Adding Projects Guide](./06-adding-projects.md) - Adding videos to projects
- [Utility Functions](../06-guides/utilities/01-utility-functions.md) - `isVideoFile()` function
- [Frontmatter Schema](./02-json-schema.md) - Media field structure

---

**Related Files**: `lib/utils.ts`, `app/projects/[slug]/page.tsx`, `content/projects/`

# -*- coding: utf-8 -*-
"""
tools/gen_3d_assets.py  --  Compress 3D book mockups to lightweight WebP
and generate 1280x720 editorial blog banners featuring the 3D books.

Preserves all original 2D covers (covers/*.jpg) and raw mockups (assets/all_covers/**).
Generates:
  - covers/3d/<key>.webp         (all 22 books, transparent RGBA, ~30-55 KB each)
  - assets/articles/<slug>.webp  (all 14 blog banners with floating 3D books)

Usage:
  python tools/gen_3d_assets.py
"""
import glob, html as H, os, re, textwrap
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
os.chdir(PUBLIC)

BOOK_NUMBER_TO_KEY = {
    "01": "stop_spiraling",
    "02": "somatic_pacing",
    "03": "scarcity_mindset",
    "04": "dopamine_reset",
    "05": "courage_to_disappoint",
    "06": "wired_for_security",
    "07": "mastering_the_storm",
    "08": "procrastination_loop",
    "09": "thawing_the_freeze",
    "10": "inability_to_rest",
    "11": "midnight_nervous_system",
    "12": "shame_collapse",
    "13": "phantom_alarm",
    "14": "social_hangover",
    "15": "braced_body",
    "16": "imposter_alarm",
    "17": "calm_alarm",
    "18": "intimacy_armor",
    "19": "unruly_brain",
    "20": "good_child_trap",
    "21": "nervous_stomach",
    "22": "grief_hold",
}


def font(name, size):
    path = os.path.join(r"C:\Windows\Fonts", name)
    return ImageFont.truetype(path, size)


def strip_emoji(s):
    return re.sub(r"[^\x00-\x7F]+", "", s).strip()


def compress_3d_covers():
    out_dir = os.path.join("covers", "3d")
    os.makedirs(out_dir, exist_ok=True)
    src_files = sorted(glob.glob(os.path.join(ROOT, "studio_raw", "all_covers", "3d_mockups", "*.png")))
    total_src = 0
    total_out = 0
    print("=== Compressing 22 3D Mockups -> covers/3d/*.webp ===")
    for src in src_files:
        base = os.path.basename(src)
        num = base.split(" - ")[0].strip()
        key = BOOK_NUMBER_TO_KEY.get(num)
        if not key:
            print(f"SKIP unmapped mockup: {base}")
            continue
        dst = os.path.join(out_dir, f"{key}.webp")
        im = Image.open(src).convert("RGBA")
        im = im.resize((640, 800), Image.Resampling.LANCZOS)
        im.save(dst, "WEBP", quality=84, method=6)
        s_kb = os.path.getsize(src) / 1024
        d_kb = os.path.getsize(dst) / 1024
        total_src += s_kb
        total_out += d_kb
        print(f"  {key}.webp: {s_kb:.0f} KB -> {d_kb:.1f} KB")
    print(f"Total 3D Mockups: {total_src/1024:.2f} MB -> {total_out/1024:.2f} MB\n")


def make_editorial_banner(title, cat_label, book_title, cover_3d_path, out_path):
    W, H_px = 1280, 720
    canvas = Image.new("RGBA", (W, H_px), (10, 13, 22, 255))

    # Ambient dark luxury glow layer
    glow = Image.new("RGBA", (W, H_px), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    # Warm gold spotlight behind 3D book on the right
    gd.ellipse((740, 60, 1270, 650), fill=(212, 175, 55, 58))
    gd.ellipse((830, 140, 1210, 560), fill=(240, 208, 96, 36))
    # Subtle deep violet-indigo glow on left behind text
    gd.ellipse((-120, -100, 520, 460), fill=(68, 52, 128, 42))
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    canvas = Image.alpha_composite(canvas, glow)

    # Subtle framing borders & architectural hairlines
    overlay = Image.new("RGBA", (W, H_px), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.line([(56, 36), (W - 56, 36)], fill=(212, 175, 55, 40), width=1)
    od.line([(56, H_px - 36), (W - 56, H_px - 36)], fill=(212, 175, 55, 40), width=1)
    # Top subtle accent bar
    od.rectangle([(0, 0), (W, 4)], fill=(212, 175, 55, 190))

    # Translucent Category Pill
    pill_text = f"{strip_emoji(cat_label).upper()}  ·  SOMATIC PROTOCOL"
    f_pill = font("segoeuib.ttf", 19)
    tb = od.textbbox((0, 0), pill_text, font=f_pill)
    pw = (tb[2] - tb[0]) + 44
    ph = 44
    px, py = 64, 72
    od.rounded_rectangle([(px, py), (px + pw, py + ph)], radius=22,
                         fill=(212, 175, 55, 28), outline=(212, 175, 55, 130), width=1)
    canvas = Image.alpha_composite(canvas, overlay)

    draw = ImageDraw.Draw(canvas)
    draw.text((px + 22, py + 10), pill_text, font=f_pill, fill=(240, 208, 96, 255))

    # Crisp Serif Article Title (auto-fit size so 3-4 lines fit comfortably left of 3D book)
    max_text_w = 690
    f_size = 46
    wrapped = []
    while f_size >= 34:
        f_title = font("GeorgiaPro-Bold.ttf", f_size)
        approx_chars = int(max_text_w / (f_size * 0.52))
        lines = textwrap.wrap(title, width=approx_chars)
        # Measure widest line accurately
        too_wide = any((draw.textbbox((0, 0), ln, font=f_title)[2]) > max_text_w for ln in lines)
        if not too_wide and len(lines) <= 4:
            wrapped = lines
            break
        f_size -= 3
    if not wrapped:
        f_title = font("GeorgiaPro-Bold.ttf", 34)
        wrapped = textwrap.wrap(title, width=34)[:5]

    ty = 152
    line_h = int(f_size * 1.24)
    for ln in wrapped:
        draw.text((64, ty), ln, font=f_title, fill=(246, 241, 232, 255))
        ty += line_h

    # Gold divider below title
    div_y = max(ty + 26, 480)
    if div_y > 540:
        div_y = ty + 20
    draw.line([(64, div_y), (144, div_y)], fill=(212, 175, 55, 220), width=3)

    # Book attribution & Author line
    f_book = font("segoeuib.ttf", 22)
    f_auth = font("segoeui.ttf", 19)
    draw.text((64, div_y + 20), f"From the book: {book_title}", font=f_book, fill=(232, 200, 74, 255))
    draw.text((64, div_y + 52), "Tarun Mankar  ·  The Somatic Library", font=f_auth, fill=(168, 160, 184, 255))

    # Paste Transparent 3D Book Mockup cleanly on the right
    book_im = Image.open(cover_3d_path).convert("RGBA")
    # Crop transparent excess padding lightly so book fills slot nicely
    bbox = book_im.getbbox()
    if bbox:
        book_im = book_im.crop(bbox)
    target_h = 560
    ratio = target_h / book_im.height
    target_w = int(book_im.width * ratio)
    if target_w > 450:
        target_w = 450
        ratio = target_w / book_im.width
        target_h = int(book_im.height * ratio)
    book_im = book_im.resize((target_w, target_h), Image.Resampling.LANCZOS)

    bx = 995 - target_w // 2
    by = (H_px - target_h) // 2 + 8

    # Soft dark drop-shadow beneath angled book
    shad = Image.new("RGBA", (W, H_px), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shad)
    sd.ellipse((bx + 20, by + target_h - 32, bx + target_w - 10, by + target_h + 18), fill=(0, 0, 0, 165))
    shad = shad.filter(ImageFilter.GaussianBlur(18))
    canvas = Image.alpha_composite(canvas, shad)

    canvas.alpha_composite(book_im, (bx, by))
    canvas.convert("RGB").save(out_path, "WEBP", quality=84, method=6)


def generate_blog_banners():
    txt = open("articles.html", encoding="utf-8").read()
    blocks = re.findall(r'<a href="(/articles/[^"]+)" class="article-card"[^>]*>(.*?)</a>', txt, re.S)
    print(f"=== Regenerating {len(blocks)} Editorial Blog Banners with 3D Books ===")
    for href, blk in blocks:
        out_img = re.search(r'src="([^"]+)"', blk).group(1)
        cat_raw = H.unescape(re.search(r'class="article-card-meta"[^>]*>\s*<span[^>]*>(.*?)</span>', blk, re.S).group(1).strip())
        title = H.unescape(re.search(r'<h2 class="article-card-title">\s*(.*?)\s*</h2>', blk, re.S).group(1).strip())
        ap = href.lstrip("/") + ".html"
        at = open(ap, encoding="utf-8").read()
        book_title = H.unescape(re.search(r'<h3 class="buy-box-title">(.*?)</h3>', at).group(1).strip())
        cov_ref = re.search(r'class="buy-box-cover-wrap"[^>]*>\s*<img src="([^"]+)"', at, re.S).group(1)
        # Resolve key from either ../covers/foo.jpg or ../covers/3d/foo.webp
        cov_key = os.path.splitext(os.path.basename(cov_ref))[0]
        cover_3d = os.path.join("covers", "3d", f"{cov_key}.webp")
        make_editorial_banner(title, cat_raw, book_title, cover_3d, out_img)
        print(f"  {out_img}: {os.path.getsize(out_img)/1024:.1f} KB (3D: {cov_key}.webp)")


if __name__ == "__main__":
    compress_3d_covers()
    generate_blog_banners()

"""
Generate Flow app icons matching Logo.tsx design + Play Store screenshots.

Logo.tsx design:
- Rose Pink gradient: #EC4899 -> #E880C0 -> #D8D8D8 (diagonal)
- White infinity symbol (SVG path with cubic beziers)
- Accent dots at intersection points
- Glass shine effect (top 40%)
- Text: "flow" lowercase, tagline "FOCUS . FLOW . ACHIEVE"

Creates:
- icon.png (1024x1024) - iOS/main icon (rounded corners, RGBA)
- adaptive-icon.png (1024x1024) - Android adaptive (no corners, RGBA)
- play-store-icon.png (512x512) - Google Play Console (fully opaque RGB square, NO transparency)
- splash-icon.png (200x200) - Splash symbol
- favicon.png (48x48) - Web favicon
- screenshots/ - Play Store screenshot mockups

Google Play Console icon requirements:
- Exactly 512x512 pixels
- PNG format, 32-bit color
- Fully opaque (NO alpha/transparency)
- NO pre-rounded corners (Play Store applies its own mask)
- All content within safe zone (80% of icon area)
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
import os

ASSETS_DIR = os.path.join(os.path.dirname(__file__), "assets")
SCREENSHOTS_DIR = os.path.join(os.path.dirname(__file__), "screenshots")

# Rose theme from Logo.tsx: ACTIVE_THEME = LOGO_THEMES.rose
ROSE_GRADIENT = [(236, 72, 153), (232, 128, 192), (216, 216, 216)]  # #EC4899, #E880C0, #D8D8D8
BRAND_PINK = (236, 72, 153)  # #EC4899
BRAND_ACCENT = (232, 128, 192)  # #E880C0


def create_rounded_rectangle_mask(size, radius):
    """Create a mask with rounded corners."""
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def interpolate_color(c1, c2, t):
    """Interpolate between two RGB colors."""
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def diagonal_gradient_3stop(size, colors):
    """Create a diagonal gradient with 3 color stops."""
    img = Image.new('RGBA', (size, size))
    pixels = img.load()
    for y in range(size):
        for x in range(size):
            # Diagonal ratio (top-left to bottom-right)
            ratio = (x + y) / (2 * size)
            # Smooth easing
            ratio = ratio * ratio * (3 - 2 * ratio)

            if ratio < 0.5:
                color = interpolate_color(colors[0], colors[1], ratio * 2)
            else:
                color = interpolate_color(colors[1], colors[2], (ratio - 0.5) * 2)

            pixels[x, y] = (*color, 255)
    return img


def cubic_bezier(p0, p1, p2, p3, t):
    """Evaluate cubic bezier at parameter t."""
    u = 1 - t
    x = u**3 * p0[0] + 3 * u**2 * t * p1[0] + 3 * u * t**2 * p2[0] + t**3 * p3[0]
    y = u**3 * p0[1] + 3 * u**2 * t * p1[1] + 3 * u * t**2 * p2[1] + t**3 * p3[1]
    return (x, y)


def get_infinity_points(cx, cy, scale_x, scale_y, num_points=800):
    """
    Generate the infinity symbol path matching Logo.tsx SVG:
    M 15,30 C 15,15 25,15 35,30 C 45,45 55,45 65,30 C 75,15 85,15 85,30
    C 85,45 75,45 65,30 C 55,15 45,15 35,30 C 25,45 15,45 15,30 Z

    ViewBox is 0 0 100 60, so center is at (50, 30).
    """
    # SVG viewBox: 100 x 60, origin center roughly (50, 30)
    # Normalize to (-1, 1) range then scale
    vw, vh = 100, 60
    vcx, vcy = 50, 30

    # 6 cubic bezier segments from the SVG path
    segments = [
        # M 15,30 C 15,15 25,15 35,30
        ((15, 30), (15, 15), (25, 15), (35, 30)),
        # C 45,45 55,45 65,30
        ((35, 30), (45, 45), (55, 45), (65, 30)),
        # C 75,15 85,15 85,30
        ((65, 30), (75, 15), (85, 15), (85, 30)),
        # C 85,45 75,45 65,30
        ((85, 30), (85, 45), (75, 45), (65, 30)),
        # C 55,15 45,15 35,30
        ((65, 30), (55, 15), (45, 15), (35, 30)),
        # C 25,45 15,45 15,30
        ((35, 30), (25, 45), (15, 45), (15, 30)),
    ]

    points_per_segment = num_points // len(segments)
    all_points = []

    for seg in segments:
        for i in range(points_per_segment):
            t = i / points_per_segment
            pt = cubic_bezier(seg[0], seg[1], seg[2], seg[3], t)
            # Transform from SVG coords to pixel coords
            nx = (pt[0] - vcx) / (vw / 2)  # -1 to 1
            ny = (pt[1] - vcy) / (vh / 2)  # -1 to 1
            px = cx + nx * scale_x
            py = cy + ny * scale_y
            all_points.append((px, py))

    return all_points


def draw_infinity_aa(img, cx, cy, scale_x, scale_y, color, line_width, dot_radius=None):
    """Draw the infinity symbol with anti-aliasing using supersampling."""
    aa = 4
    aa_img = Image.new('RGBA', (img.width * aa, img.height * aa), (0, 0, 0, 0))
    aa_draw = ImageDraw.Draw(aa_img)

    points = get_infinity_points(cx * aa, cy * aa, scale_x * aa, scale_y * aa, num_points=1200)
    aa_width = line_width * aa

    # Draw the continuous path
    for i in range(len(points) - 1):
        aa_draw.line([points[i], points[i + 1]], fill=color, width=aa_width)

    # Round caps along the path
    r = aa_width // 2
    for pt in points[::4]:
        aa_draw.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=color)

    # Accent dots at the intersection points (where the paths cross: x=35 and x=65 in SVG)
    if dot_radius:
        dr = int(dot_radius * aa)
        # The intersection points in SVG are at (35, 30) and (65, 30)
        # Transform: nx = (35-50)/50 = -0.3, ny = 0
        dot1_x = cx * aa + (-0.3) * scale_x * aa
        dot1_y = cy * aa
        dot2_x = cx * aa + (0.3) * scale_x * aa
        dot2_y = cy * aa
        aa_draw.ellipse([dot1_x - dr, dot1_y - dr, dot1_x + dr, dot1_y + dr], fill=color)
        aa_draw.ellipse([dot2_x - dr, dot2_y - dr, dot2_x + dr, dot2_y + dr], fill=color)

    # Downsample
    aa_img = aa_img.resize((img.width, img.height), Image.LANCZOS)
    img.paste(aa_img, (0, 0), aa_img)


def add_glass_shine(img, size, corner_radius=0):
    """Add the glass shine overlay from Logo.tsx (top 40%, white 18% opacity)."""
    shine = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    shine_draw = ImageDraw.Draw(shine)
    # Top 40% with rounded bottom
    shine_height = int(size * 0.4)
    shine_draw.rounded_rectangle(
        [0, 0, size - 1, shine_height],
        radius=corner_radius,
        fill=(255, 255, 255, 46)  # 18% of 255 ≈ 46
    )
    # Fade out the bottom edge
    for y in range(shine_height - 40, shine_height):
        alpha = int(46 * (shine_height - y) / 40)
        for x in range(size):
            r, g, b, a = shine.getpixel((x, y))
            if a > 0:
                shine.putpixel((x, y), (255, 255, 255, min(a, alpha)))
    img.paste(shine, (0, 0), shine)


def get_font(bold=True, size=48):
    """Try to load a system font."""
    if bold:
        paths = [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "C:/Windows/Fonts/calibrib.ttf",
        ]
    else:
        paths = [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "C:/Windows/Fonts/calibri.ttf",
        ]
    for fp in paths:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()


def add_text_aa(img, text, y, font_size, color, size):
    """Add anti-aliased text centered on image."""
    aa = 4
    text_layer = Image.new('RGBA', (size * aa, size * aa), (0, 0, 0, 0))
    td = ImageDraw.Draw(text_layer)
    font = get_font(bold=True, size=font_size * aa)
    bbox = td.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    tx = (size * aa - tw) // 2
    # Shadow
    td.text((tx + 6, y * aa + 6), text, fill=(0, 0, 0, 35), font=font)
    # Main
    td.text((tx, y * aa), text, fill=color, font=font)
    text_layer = text_layer.resize((size, size), Image.LANCZOS)
    return Image.alpha_composite(img, text_layer)


def create_flow_icon(size=1024):
    """Create the main Flow app icon matching Logo.tsx Rose theme."""
    # 1. Diagonal gradient background (Rose theme)
    img = diagonal_gradient_3stop(size, ROSE_GRADIENT)

    # 2. Apply rounded rectangle mask (iOS-style, ~22% radius)
    corner_radius = int(size * 0.22)
    mask = create_rounded_rectangle_mask((size, size), corner_radius)
    final = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    final.paste(img, (0, 0), mask)
    img = final

    # 3. Glass shine effect
    add_glass_shine(img, size, corner_radius)

    # 4. Draw infinity symbol with shadow
    symbol_sx = size * 0.30  # horizontal scale
    symbol_sy = size * 0.18  # vertical scale
    lw = int(size * 0.042)
    dot_r = int(lw * 0.6)

    # Shadow
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw_infinity_aa(shadow, size // 2 + 3, size // 2 - int(size * 0.04) + 3,
                     symbol_sx, symbol_sy, (0, 0, 0, 45), lw, dot_r)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=6))
    img = Image.alpha_composite(img, shadow)

    # Main white symbol
    draw_infinity_aa(img, size // 2, size // 2 - int(size * 0.04),
                     symbol_sx, symbol_sy, (255, 255, 255, 250), lw, dot_r)

    # 5. Add "flow" text (lowercase, matching Logo.tsx)
    img = add_text_aa(img, "flow", int(size * 0.62), int(size * 0.1), (255, 255, 255, 230), size)

    # 6. Add tagline
    img = add_text_aa(img, "FOCUS  ·  FLOW  ·  ACHIEVE", int(size * 0.74), int(size * 0.028), (255, 255, 255, 170), size)

    return img


def create_adaptive_icon(size=1024):
    """Create Android adaptive icon (no rounded corners)."""
    img = diagonal_gradient_3stop(size, ROSE_GRADIENT)

    # Glass shine
    add_glass_shine(img, size)

    # Symbol centered in safe zone (inner 66%)
    symbol_sx = size * 0.24
    symbol_sy = size * 0.145
    lw = int(size * 0.038)
    dot_r = int(lw * 0.6)

    # Shadow
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw_infinity_aa(shadow, size // 2 + 3, size // 2 - int(size * 0.05) + 3,
                     symbol_sx, symbol_sy, (0, 0, 0, 45), lw, dot_r)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=6))
    img = Image.alpha_composite(img, shadow)

    draw_infinity_aa(img, size // 2, size // 2 - int(size * 0.05),
                     symbol_sx, symbol_sy, (255, 255, 255, 250), lw, dot_r)

    img = add_text_aa(img, "flow", int(size * 0.58), int(size * 0.085), (255, 255, 255, 230), size)
    img = add_text_aa(img, "FOCUS  ·  FLOW  ·  ACHIEVE", int(size * 0.69), int(size * 0.024), (255, 255, 255, 170), size)

    return img


def create_splash_icon(size=200):
    """Create splash screen icon (symbol only, transparent background)."""
    large = 800
    img = Image.new('RGBA', (large, large), (0, 0, 0, 0))

    sx, sy = large * 0.30, large * 0.18
    lw = int(large * 0.045)
    dot_r = int(lw * 0.6)
    draw_infinity_aa(img, large // 2, large // 2, sx, sy, (*BRAND_PINK, 255), lw, dot_r)

    return img.resize((size, size), Image.LANCZOS)


# ============================================
# PLAY STORE SCREENSHOTS (1080x1920 portrait)
# ============================================

def create_phone_frame(screenshot_img, frame_color=(30, 30, 30)):
    """Wrap a screenshot in a modern phone bezel frame."""
    # Phone dimensions
    pw, ph = 380, 780
    bezel = 12
    notch_h = 28
    corner_r = 40
    screen_r = 30

    frame = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    draw = ImageDraw.Draw(frame)

    # Outer phone body
    draw.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=corner_r, fill=frame_color)

    # Screen area
    sx, sy = bezel, bezel + notch_h
    sw, sh = pw - 2 * bezel, ph - 2 * bezel - notch_h - 8
    draw.rounded_rectangle([sx, sy, sx + sw, sy + sh], radius=screen_r, fill=(255, 255, 255))

    # Resize screenshot to fit screen
    screen = screenshot_img.resize((sw, sh), Image.LANCZOS)

    # Create screen mask
    screen_mask = Image.new('L', (sw, sh), 0)
    mask_draw = ImageDraw.Draw(screen_mask)
    mask_draw.rounded_rectangle([0, 0, sw - 1, sh - 1], radius=screen_r, fill=255)

    frame.paste(screen, (sx, sy), screen_mask)

    # Notch
    notch_w = 100
    nx = (pw - notch_w) // 2
    draw.rounded_rectangle([nx, 0, nx + notch_w, notch_h + bezel],
                           radius=12, fill=frame_color)

    return frame


def create_screenshot_slide(
    bg_gradient_colors,
    headline,
    subtext,
    phone_content_color=(245, 245, 250),
    feature_items=None,
    slide_num=1,
):
    """Create a Play Store screenshot (1080x1920)."""
    w, h = 1080, 1920
    img = Image.new('RGBA', (w, h))

    # Background gradient (vertical)
    pixels = img.load()
    for y in range(h):
        ratio = y / h
        color = interpolate_color(bg_gradient_colors[0], bg_gradient_colors[1], ratio)
        for x in range(w):
            pixels[x, y] = (*color, 255)

    draw = ImageDraw.Draw(img)

    # --- Top section: Text ---
    # Headline
    headline_font = get_font(bold=True, size=64)
    bbox = draw.textbbox((0, 0), headline, font=headline_font)
    tw = bbox[2] - bbox[0]
    draw.text(((w - tw) // 2, 100), headline, fill=(255, 255, 255), font=headline_font)

    # Subtext
    sub_font = get_font(bold=False, size=32)
    bbox2 = draw.textbbox((0, 0), subtext, font=sub_font)
    tw2 = bbox2[2] - bbox2[0]
    draw.text(((w - tw2) // 2, 190), subtext, fill=(255, 255, 255, 200), font=sub_font)

    # --- Phone mockup in center ---
    # Create a fake app screen
    screen_w, screen_h = 356, 722
    screen = Image.new('RGBA', (screen_w, screen_h), phone_content_color)
    screen_draw = ImageDraw.Draw(screen)

    if slide_num == 1:
        # Timer screen mockup
        _draw_timer_mockup(screen, screen_draw, screen_w, screen_h)
    elif slide_num == 2:
        # Stats/Analytics mockup
        _draw_stats_mockup(screen, screen_draw, screen_w, screen_h)
    elif slide_num == 3:
        # Themes mockup
        _draw_themes_mockup(screen, screen_draw, screen_w, screen_h)
    elif slide_num == 4:
        # Wellness mockup
        _draw_wellness_mockup(screen, screen_draw, screen_w, screen_h)
    elif slide_num == 5:
        # Settings/Features mockup
        _draw_features_mockup(screen, screen_draw, screen_w, screen_h)

    phone = create_phone_frame(screen)

    # Center phone
    phone_x = (w - phone.width) // 2
    phone_y = 300
    # Phone shadow
    shadow = Image.new('RGBA', (phone.width + 40, phone.height + 40), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle([10, 10, phone.width + 29, phone.height + 29],
                                  radius=44, fill=(0, 0, 0, 60))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=15))
    img.paste(shadow, (phone_x - 20, phone_y - 10), shadow)
    img.paste(phone, (phone_x, phone_y), phone)

    # --- Bottom: Feature bullets ---
    if feature_items:
        y_start = phone_y + phone.height + 60
        bullet_font = get_font(bold=False, size=28)
        for i, item in enumerate(feature_items):
            text = f"✦  {item}"
            bbox = draw.textbbox((0, 0), text, font=bullet_font)
            tw = bbox[2] - bbox[0]
            draw.text(((w - tw) // 2, y_start + i * 50), text,
                      fill=(255, 255, 255, 220), font=bullet_font)

    # Logo watermark at bottom
    logo_font = get_font(bold=True, size=36)
    draw.text((w // 2 - 40, h - 80), "flow", fill=(255, 255, 255, 180), font=logo_font)

    # Flatten to RGB (no alpha) — Play Store requires 24-bit PNG or JPEG
    flat = Image.new('RGB', (w, h), bg_gradient_colors[0])
    flat.paste(img.convert('RGB'), (0, 0))
    return flat


def _draw_timer_mockup(screen, draw, w, h):
    """Draw a timer screen mockup."""
    # Background
    draw.rectangle([0, 0, w, h], fill=(248, 250, 252))

    # Header area
    draw.rectangle([0, 0, w, 60], fill=(*BRAND_PINK, 255))
    hf = get_font(bold=True, size=18)
    draw.text((w // 2 - 30, 20), "flow", fill=(255, 255, 255), font=hf)

    # Timer circle
    cx, cy, cr = w // 2, 240, 110
    # Outer ring
    draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], outline=(*BRAND_PINK, 255), width=8)
    # Inner fill
    draw.ellipse([cx - cr + 12, cy - cr + 12, cx + cr - 12, cy + cr - 12], fill=(255, 255, 255))

    # Timer text
    timer_font = get_font(bold=True, size=48)
    draw.text((cx - 55, cy - 25), "25:00", fill=(30, 30, 30), font=timer_font)

    # Label
    label_font = get_font(bold=False, size=14)
    draw.text((cx - 30, cy + 30), "FOCUS TIME", fill=(100, 100, 100), font=label_font)

    # Start button
    btn_y = 390
    draw.rounded_rectangle([w // 2 - 80, btn_y, w // 2 + 80, btn_y + 50],
                           radius=25, fill=(*BRAND_PINK, 255))
    btn_font = get_font(bold=True, size=20)
    draw.text((w // 2 - 25, btn_y + 14), "Start", fill=(255, 255, 255), font=btn_font)

    # Duration chips
    chip_y = 470
    durations = ["15m", "25m", "45m", "60m"]
    chip_w = 60
    gap = 12
    start_x = (w - (len(durations) * chip_w + (len(durations) - 1) * gap)) // 2
    chip_font = get_font(bold=False, size=14)
    for i, d in enumerate(durations):
        cx = start_x + i * (chip_w + gap)
        is_active = d == "25m"
        fill = (*BRAND_PINK, 255) if is_active else (240, 240, 240)
        text_col = (255, 255, 255) if is_active else (100, 100, 100)
        draw.rounded_rectangle([cx, chip_y, cx + chip_w, chip_y + 32], radius=16, fill=fill)
        draw.text((cx + 16, chip_y + 7), d, fill=text_col, font=chip_font)

    # Stats preview
    stat_y = 530
    draw.rounded_rectangle([20, stat_y, w - 20, stat_y + 80], radius=12, fill=(255, 255, 255))
    sf = get_font(bold=False, size=12)
    bf = get_font(bold=True, size=22)
    # Today's focus
    draw.text((40, stat_y + 10), "Today", fill=(130, 130, 130), font=sf)
    draw.text((40, stat_y + 28), "2h 15m", fill=(30, 30, 30), font=bf)
    # Streak
    draw.text((160, stat_y + 10), "Streak", fill=(130, 130, 130), font=sf)
    draw.text((160, stat_y + 28), "7 days", fill=(*BRAND_PINK, 255), font=bf)
    # Sessions
    draw.text((270, stat_y + 10), "Sessions", fill=(130, 130, 130), font=sf)
    draw.text((270, stat_y + 28), "5", fill=(30, 30, 30), font=bf)

    # Quote card
    qy = stat_y + 100
    draw.rounded_rectangle([20, qy, w - 20, qy + 60], radius=8, fill=(255, 255, 255))
    draw.rectangle([20, qy, 24, qy + 60], fill=(*BRAND_PINK, 255))
    qf = get_font(bold=False, size=12)
    draw.text((36, qy + 12), '"The secret of getting ahead', fill=(80, 80, 80), font=qf)
    draw.text((36, qy + 30), 'is getting started." - Mark Twain', fill=(80, 80, 80), font=qf)


def _draw_stats_mockup(screen, draw, w, h):
    """Draw analytics/stats screen mockup."""
    draw.rectangle([0, 0, w, h], fill=(248, 250, 252))

    # Header
    draw.rectangle([0, 0, w, 60], fill=(*BRAND_PINK, 255))
    hf = get_font(bold=True, size=18)
    draw.text((w // 2 - 50, 20), "Analytics", fill=(255, 255, 255), font=hf)

    # Weekly chart
    chart_y = 90
    draw.rounded_rectangle([20, chart_y, w - 20, chart_y + 200], radius=12, fill=(255, 255, 255))

    cf = get_font(bold=True, size=14)
    draw.text((30, chart_y + 10), "This Week", fill=(30, 30, 30), font=cf)

    # Bar chart
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    heights = [60, 90, 45, 120, 80, 30, 100]
    bar_w = 28
    gap = 8
    start_x = 35
    max_h = 130
    base_y = chart_y + 180
    sf = get_font(bold=False, size=10)

    for i, (day, h_val) in enumerate(zip(days, heights)):
        bx = start_x + i * (bar_w + gap)
        bar_h = h_val
        color = (*BRAND_PINK, 255) if day == "Thu" else (*BRAND_ACCENT, 180)
        draw.rounded_rectangle([bx, base_y - bar_h, bx + bar_w, base_y],
                               radius=4, fill=color)
        draw.text((bx + 4, base_y + 4), day, fill=(130, 130, 130), font=sf)

    # Summary cards
    cards_y = chart_y + 220
    card_data = [
        ("Total Focus", "14h 32m", BRAND_PINK),
        ("Sessions", "23", BRAND_ACCENT),
        ("Best Streak", "12 days", (99, 102, 241)),
        ("Avg/Day", "2h 5m", (16, 185, 129)),
    ]
    card_w = (w - 60) // 2
    card_h = 80

    for i, (label, value, color) in enumerate(card_data):
        col = i % 2
        row = i // 2
        cx = 20 + col * (card_w + 20)
        cy = cards_y + row * (card_h + 15)
        draw.rounded_rectangle([cx, cy, cx + card_w, cy + card_h], radius=10, fill=(255, 255, 255))
        # Color accent bar
        draw.rounded_rectangle([cx, cy, cx + 4, cy + card_h], radius=2, fill=(*color, 255))
        lf = get_font(bold=False, size=12)
        vf = get_font(bold=True, size=22)
        draw.text((cx + 14, cy + 12), label, fill=(130, 130, 130), font=lf)
        draw.text((cx + 14, cy + 35), value, fill=(30, 30, 30), font=vf)


def _draw_themes_mockup(screen, draw, w, h):
    """Draw themes/customization screen mockup."""
    draw.rectangle([0, 0, w, h], fill=(248, 250, 252))

    draw.rectangle([0, 0, w, 60], fill=(*BRAND_PINK, 255))
    hf = get_font(bold=True, size=18)
    draw.text((w // 2 - 35, 20), "Themes", fill=(255, 255, 255), font=hf)

    # Theme grid
    themes = [
        ("Ocean Blue", [(14, 165, 233), (6, 182, 212)]),
        ("Rose Pink", [(236, 72, 153), (232, 128, 192)]),
        ("Deep Purple", [(139, 92, 246), (167, 139, 250)]),
        ("Mint Green", [(16, 185, 129), (52, 211, 153)]),
        ("Sunset", [(245, 158, 11), (251, 191, 36)]),
        ("Indigo", [(99, 102, 241), (129, 140, 248)]),
    ]

    card_w = (w - 60) // 2
    card_h = 100
    ty = 80

    for i, (name, colors) in enumerate(themes):
        col = i % 2
        row = i // 2
        cx = 20 + col * (card_w + 20)
        cy = ty + row * (card_h + 15)

        # Card
        draw.rounded_rectangle([cx, cy, cx + card_w, cy + card_h], radius=12, fill=(255, 255, 255))

        # Color preview circle
        circle_cx = cx + card_w // 2
        circle_cy = cy + 40
        draw.ellipse([circle_cx - 25, circle_cy - 25, circle_cx + 25, circle_cy + 25],
                     fill=(*colors[0], 255))
        draw.ellipse([circle_cx - 15, circle_cy - 15, circle_cx + 15, circle_cy + 15],
                     fill=(*colors[1], 255))

        # Name
        nf = get_font(bold=False, size=11)
        bbox = draw.textbbox((0, 0), name, font=nf)
        tw = bbox[2] - bbox[0]
        draw.text((cx + (card_w - tw) // 2, cy + 75), name, fill=(80, 80, 80), font=nf)

        # Active indicator
        if name == "Rose Pink":
            draw.rounded_rectangle([cx, cy, cx + card_w, cy + card_h], radius=12,
                                   outline=(*BRAND_PINK, 255), width=3)
            check_font = get_font(bold=True, size=14)
            draw.text((cx + card_w - 22, cy + 6), "✓", fill=(*BRAND_PINK, 255), font=check_font)


def _draw_wellness_mockup(screen, draw, w, h):
    """Draw wellness/meditation screen mockup."""
    draw.rectangle([0, 0, w, h], fill=(248, 250, 252))

    draw.rectangle([0, 0, w, 60], fill=(16, 185, 129))
    hf = get_font(bold=True, size=18)
    draw.text((w // 2 - 45, 20), "Wellness", fill=(255, 255, 255), font=hf)

    # Mood tracker
    my = 80
    draw.rounded_rectangle([20, my, w - 20, my + 120], radius=12, fill=(255, 255, 255))
    mf = get_font(bold=True, size=14)
    draw.text((30, my + 10), "How are you feeling?", fill=(30, 30, 30), font=mf)

    moods = ["😊", "😌", "😤", "😴", "🔥"]
    mood_x = 40
    for i, emoji in enumerate(moods):
        ef = get_font(bold=False, size=28)
        x = mood_x + i * 60
        is_sel = i == 0
        if is_sel:
            draw.ellipse([x - 5, my + 42, x + 40, my + 87], fill=(16, 185, 129, 30))
        draw.text((x, my + 48), emoji, fill=(0, 0, 0), font=ef)

    # Breathing exercise
    by = my + 140
    draw.rounded_rectangle([20, by, w - 20, by + 140], radius=12, fill=(255, 255, 255))
    draw.text((30, by + 10), "Breathing Exercise", fill=(30, 30, 30), font=mf)

    # Breathing circle
    bcx, bcy = w // 2, by + 85
    draw.ellipse([bcx - 35, bcy - 35, bcx + 35, bcy + 35],
                 outline=(16, 185, 129), width=4)
    bf = get_font(bold=False, size=14)
    draw.text((bcx - 25, bcy - 8), "Inhale", fill=(16, 185, 129), font=bf)

    # Mindfulness minutes
    mmy = by + 160
    draw.rounded_rectangle([20, mmy, w - 20, mmy + 80], radius=12, fill=(255, 255, 255))
    draw.text((30, mmy + 10), "Mindfulness Minutes", fill=(30, 30, 30), font=mf)
    vf = get_font(bold=True, size=28)
    draw.text((30, mmy + 35), "45 min", fill=(16, 185, 129), font=vf)
    sf = get_font(bold=False, size=12)
    draw.text((140, mmy + 45), "this week", fill=(130, 130, 130), font=sf)

    # Focus score
    fy = mmy + 100
    draw.rounded_rectangle([20, fy, w - 20, fy + 90], radius=12, fill=(255, 255, 255))
    draw.text((30, fy + 10), "Focus Score", fill=(30, 30, 30), font=mf)
    score_font = get_font(bold=True, size=36)
    draw.text((30, fy + 35), "87", fill=(*BRAND_PINK, 255), font=score_font)
    draw.text((85, fy + 50), "/ 100", fill=(130, 130, 130), font=sf)


def _draw_features_mockup(screen, draw, w, h):
    """Draw features overview mockup."""
    draw.rectangle([0, 0, w, h], fill=(248, 250, 252))

    draw.rectangle([0, 0, w, 60], fill=(*BRAND_PINK, 255))
    hf = get_font(bold=True, size=18)
    draw.text((w // 2 - 40, 20), "Features", fill=(255, 255, 255), font=hf)

    features = [
        ("⏱️", "Pomodoro Timer", "Customizable focus sessions"),
        ("📊", "Smart Analytics", "Track your productivity trends"),
        ("🎨", "Beautiful Themes", "6 premium color themes"),
        ("🧘", "Wellness Hub", "Meditation & breathing"),
        ("🏆", "Achievements", "Unlock badges & rewards"),
        ("🎵", "Focus Music", "Binaural beats & ambient"),
        ("💪", "Focus Battles", "Compete with friends"),
        ("🤖", "AI Coach", "Personalized focus tips"),
    ]

    fy = 80
    card_h = 72

    for i, (emoji, title, desc) in enumerate(features):
        cy = fy + i * (card_h + 10)
        draw.rounded_rectangle([20, cy, w - 20, cy + card_h], radius=10, fill=(255, 255, 255))

        # Emoji
        ef = get_font(bold=False, size=28)
        draw.text((32, cy + 18), emoji, fill=(0, 0, 0), font=ef)

        # Title
        tf = get_font(bold=True, size=14)
        draw.text((75, cy + 14), title, fill=(30, 30, 30), font=tf)

        # Description
        df = get_font(bold=False, size=11)
        draw.text((75, cy + 38), desc, fill=(130, 130, 130), font=df)


def generate_screenshots():
    """Generate Play Store screenshot set."""
    os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

    slides = [
        {
            "bg": [(236, 72, 153), (180, 50, 120)],
            "headline": "Focus Like Never Before",
            "subtext": "Beautiful Pomodoro timer for deep work",
            "features": ["Customizable timer durations", "Daily focus tracking", "Inspiring quotes"],
            "slide_num": 1,
        },
        {
            "bg": [(99, 102, 241), (67, 56, 202)],
            "headline": "Track Your Progress",
            "subtext": "Beautiful analytics & insights",
            "features": ["Weekly & monthly charts", "Focus score tracking", "Streak counter"],
            "slide_num": 2,
        },
        {
            "bg": [(139, 92, 246), (109, 40, 217)],
            "headline": "Make It Yours",
            "subtext": "6 premium themes to match your style",
            "features": ["Ocean, Rose, Purple, Mint & more", "Dark mode support", "Custom sounds"],
            "slide_num": 3,
        },
        {
            "bg": [(16, 185, 129), (5, 150, 105)],
            "headline": "Mindful Productivity",
            "subtext": "Wellness features for balanced focus",
            "features": ["Breathing exercises", "Mood tracking", "Mindfulness minutes"],
            "slide_num": 4,
        },
        {
            "bg": [(236, 72, 153), (219, 39, 119)],
            "headline": "Packed with Features",
            "subtext": "Everything you need to stay focused",
            "features": ["AI coaching", "Focus battles", "Achievements & rewards"],
            "slide_num": 5,
        },
    ]

    for i, slide in enumerate(slides):
        print(f"  Creating screenshot {i + 1}/5: {slide['headline']}...")
        img = create_screenshot_slide(
            bg_gradient_colors=slide["bg"],
            headline=slide["headline"],
            subtext=slide["subtext"],
            feature_items=slide["features"],
            slide_num=slide["slide_num"],
        )
        img.save(os.path.join(SCREENSHOTS_DIR, f"screenshot_{i + 1}.png"), "PNG", quality=95)

    print(f"  All screenshots saved to {SCREENSHOTS_DIR}")


def create_feature_graphic():
    """
    Create Google Play Console Feature Graphic.

    Requirements:
    - Exactly 1024 x 500 pixels
    - JPEG or 24-bit PNG (no alpha)
    - This is the banner at the top of the Play Store listing
    """
    w, h = 1024, 500
    img = Image.new('RGB', (w, h))
    pixels = img.load()

    # Diagonal gradient (Rose theme)
    for y in range(h):
        for x in range(w):
            ratio = (x / w * 0.7 + y / h * 0.3)
            ratio = ratio * ratio * (3 - 2 * ratio)
            if ratio < 0.5:
                color = interpolate_color(ROSE_GRADIENT[0], ROSE_GRADIENT[1], ratio * 2)
            else:
                color = interpolate_color(ROSE_GRADIENT[1], ROSE_GRADIENT[2], (ratio - 0.5) * 2)
            pixels[x, y] = color

    img_rgba = img.convert('RGBA')

    # Glass shine (top 35%)
    shine = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    shine_draw = ImageDraw.Draw(shine)
    shine_h = int(h * 0.35)
    shine_draw.rectangle([0, 0, w - 1, shine_h], fill=(255, 255, 255, 30))
    for yy in range(shine_h - 20, shine_h):
        alpha = int(30 * (shine_h - yy) / 20)
        for xx in range(w):
            shine.putpixel((xx, yy), (255, 255, 255, alpha))
    img_rgba = Image.alpha_composite(img_rgba, shine)

    # Infinity symbol (left-center area)
    symbol_sx = 100
    symbol_sy = 60
    lw = 18
    dot_r = int(lw * 0.6)

    # Shadow
    shadow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    draw_infinity_aa(shadow, 300 + 2, h // 2 + 2, symbol_sx, symbol_sy, (0, 0, 0, 40), lw, dot_r)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=4))
    img_rgba = Image.alpha_composite(img_rgba, shadow)

    # Main symbol
    draw_infinity_aa(img_rgba, 300, h // 2, symbol_sx, symbol_sy, (255, 255, 255, 245), lw, dot_r)

    # "flow" text (large, right of symbol)
    text_layer = Image.new('RGBA', (w * 4, h * 4), (0, 0, 0, 0))
    td = ImageDraw.Draw(text_layer)
    font_lg = get_font(bold=True, size=100 * 4)

    # "flow" wordmark
    td.text((480 * 4, 120 * 4), "flow", fill=(255, 255, 255, 240), font=font_lg)

    # Tagline
    font_sm = get_font(bold=False, size=24 * 4)
    td.text((485 * 4, 280 * 4), "FOCUS  ·  FLOW  ·  ACHIEVE", fill=(255, 255, 255, 180), font=font_sm)

    text_layer = text_layer.resize((w, h), Image.LANCZOS)
    img_rgba = Image.alpha_composite(img_rgba, text_layer)

    # Flatten to RGB
    flat = Image.new('RGB', (w, h), ROSE_GRADIENT[0])
    flat.paste(img_rgba.convert('RGB'), (0, 0))
    return flat


def create_play_store_icon(size=512):
    """
    Create Google Play Console compliant app icon.

    Requirements:
    - Exactly 512x512 pixels
    - Fully opaque RGB PNG (NO transparency/alpha)
    - NO pre-rounded corners (Play Store applies its own mask)
    - Content within safe zone (center 80%)
    """
    # Full opaque gradient background — no RGBA, no transparency
    img = Image.new('RGB', (size, size))
    pixels = img.load()

    for y in range(size):
        for x in range(size):
            ratio = (x + y) / (2 * size)
            ratio = ratio * ratio * (3 - 2 * ratio)  # smooth step

            if ratio < 0.5:
                color = interpolate_color(ROSE_GRADIENT[0], ROSE_GRADIENT[1], ratio * 2)
            else:
                color = interpolate_color(ROSE_GRADIENT[1], ROSE_GRADIENT[2], (ratio - 0.5) * 2)

            pixels[x, y] = color

    # Convert to RGBA just for compositing the symbol layers, then convert back
    img = img.convert('RGBA')

    # Glass shine (top 40%)
    shine = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    shine_draw = ImageDraw.Draw(shine)
    shine_h = int(size * 0.4)
    shine_draw.rectangle([0, 0, size - 1, shine_h], fill=(255, 255, 255, 40))
    for y in range(shine_h - 30, shine_h):
        alpha = int(40 * (shine_h - y) / 30)
        for x in range(size):
            shine.putpixel((x, y), (255, 255, 255, alpha))
    img = Image.alpha_composite(img, shine)

    # Symbol — safe zone is inner 80% so scale accordingly
    # At 512px: safe zone = ~410px wide, symbol fills ~70% of that
    symbol_sx = size * 0.28
    symbol_sy = size * 0.168
    lw = int(size * 0.042)
    dot_r = int(lw * 0.6)

    # Shadow
    shadow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw_infinity_aa(shadow, size // 2 + 2, size // 2 - int(size * 0.06) + 2,
                     symbol_sx, symbol_sy, (0, 0, 0, 50), lw, dot_r)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=5))
    img = Image.alpha_composite(img, shadow)

    # Main white infinity symbol
    draw_infinity_aa(img, size // 2, size // 2 - int(size * 0.06),
                     symbol_sx, symbol_sy, (255, 255, 255, 255), lw, dot_r)

    # "flow" text
    img = add_text_aa(img, "flow", int(size * 0.60), int(size * 0.10), (255, 255, 255, 235), size)

    # Tagline
    img = add_text_aa(img, "FOCUS  ·  FLOW  ·  ACHIEVE", int(size * 0.74), int(size * 0.030), (255, 255, 255, 175), size)

    # Convert back to RGB — removes all transparency (Play Store requirement)
    # Composite onto solid pink background to flatten any remaining alpha
    flat = Image.new('RGB', (size, size), ROSE_GRADIENT[0])
    flat.paste(img.convert('RGB'), (0, 0))

    return flat


def main():
    print("=" * 50)
    print("Flow App Asset Generator")
    print("Matching Logo.tsx Rose Pink Theme")
    print("=" * 50)

    # Generate icons
    print("\n--- ICONS ---")
    print("Creating icon.png (1024x1024)...")
    icon = create_flow_icon(1024)
    icon.save(os.path.join(ASSETS_DIR, "icon.png"), "PNG", quality=100)
    print("  Done!")

    print("Creating adaptive-icon.png (1024x1024)...")
    adaptive = create_adaptive_icon(1024)
    adaptive.save(os.path.join(ASSETS_DIR, "adaptive-icon.png"), "PNG", quality=100)
    print("  Done!")

    print("Creating play-store-icon.png (512x512, fully opaque)...")
    ps_icon = create_play_store_icon(512)
    ps_icon.save(os.path.join(ASSETS_DIR, "play-store-icon.png"), "PNG", optimize=True)
    print("  Done!")

    print("Creating feature-graphic.png (1024x500, fully opaque)...")
    fg = create_feature_graphic()
    fg.save(os.path.join(ASSETS_DIR, "feature-graphic.png"), "PNG", optimize=True)
    print("  Done!")

    print("Creating splash-icon.png (200x200)...")
    splash = create_splash_icon(200)
    splash.save(os.path.join(ASSETS_DIR, "splash-icon.png"), "PNG", quality=100)
    print("  Done!")

    print("Creating favicon.png (48x48)...")
    favicon = icon.resize((48, 48), Image.LANCZOS)
    favicon.save(os.path.join(ASSETS_DIR, "favicon.png"), "PNG", quality=100)
    print("  Done!")

    # Generate screenshots
    print("\n--- PLAY STORE SCREENSHOTS ---")
    generate_screenshots()

    print("\n" + "=" * 50)
    print("All assets generated!")
    print(f"Icons:       {ASSETS_DIR}")
    print(f"Screenshots: {SCREENSHOTS_DIR}")
    print("\nUpload to Play Console:")
    print(f"  App icon -> assets/play-store-icon.png (512x512, no transparency)")
    print("=" * 50)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Generate Placeholder Images for App Store Assets

This script creates placeholder images with specifications text
to help visualize the required dimensions and layout.

Requirements:
    pip install pillow

Usage:
    python generate-placeholder-images.py
"""

from PIL import Image, ImageDraw, ImageFont
import os
from pathlib import Path

# Colors (Flow app brand)
PINK_PRIMARY = "#EC4899"
PINK_LIGHT = "#F472B6"
WHITE = "#FFFFFF"
GRAY_LIGHT = "#F8FAFC"
GRAY_DARK = "#64748B"
TEXT_DARK = "#1E293B"

def hex_to_rgb(hex_color):
    """Convert hex color to RGB tuple"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def create_placeholder(width, height, text, filename, bg_color=GRAY_LIGHT):
    """Create a placeholder image with text"""
    # Create image
    img = Image.new('RGB', (width, height), hex_to_rgb(bg_color))
    draw = ImageDraw.Draw(img)

    # Try to use a default font
    try:
        # Try to load a TrueType font (larger size for readability)
        font_size = min(width, height) // 20
        try:
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            try:
                font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
            except:
                font = ImageFont.load_default()
    except:
        font = ImageFont.load_default()

    # Add centered text
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    position = ((width - text_width) / 2, (height - text_height) / 2)

    # Draw text with outline for better visibility
    outline_color = hex_to_rgb(WHITE)
    text_color = hex_to_rgb(TEXT_DARK)

    # Draw outline
    for adj in range(-2, 3):
        for adj2 in range(-2, 3):
            draw.text((position[0]+adj, position[1]+adj2), text, font=font, fill=outline_color)

    # Draw main text
    draw.text(position, text, font=font, fill=text_color)

    # Add dimensions at bottom
    dim_text = f"{width}×{height}"
    bbox = draw.textbbox((0, 0), dim_text, font=font)
    dim_width = bbox[2] - bbox[0]
    dim_position = ((width - dim_width) / 2, height - text_height - 20)

    # Draw dimension text
    for adj in range(-1, 2):
        for adj2 in range(-1, 2):
            draw.text((dim_position[0]+adj, dim_position[1]+adj2), dim_text, font=font, fill=outline_color)
    draw.text(dim_position, dim_text, font=font, fill=text_color)

    # Add border
    border_color = hex_to_rgb(PINK_PRIMARY)
    draw.rectangle([0, 0, width-1, height-1], outline=border_color, width=10)

    # Save image
    img.save(filename, 'PNG')
    print(f"Created: {filename}")

def main():
    """Generate all placeholder images"""
    base_path = Path("assets")

    # Create directories if they don't exist
    directories = [
        base_path / "icon",
        base_path / "screenshots/iphone/6.7-inch",
        base_path / "screenshots/iphone/6.5-inch",
        base_path / "screenshots/iphone/5.5-inch",
        base_path / "screenshots/ipad/12.9-inch",
        base_path / "screenshots/ipad/11-inch",
        base_path / "screenshots/android/phone",
        base_path / "feature-graphic",
    ]

    for directory in directories:
        directory.mkdir(parents=True, exist_ok=True)

    print("Creating placeholder images for Flow app store assets...\n")

    # App Icons
    print("Creating app icons...")
    create_placeholder(1024, 1024, "App Icon\n1024×1024",
                      base_path / "icon/icon-1024-PLACEHOLDER.png", WHITE)
    create_placeholder(512, 512, "App Icon\n512×512",
                      base_path / "icon/icon-512-PLACEHOLDER.png", WHITE)

    # iPhone Screenshots
    print("\nCreating iPhone screenshots...")
    iphone_sizes = [
        (6.7, 1290, 2796, "6.7-inch"),
        (6.5, 1242, 2688, "6.5-inch"),
        (5.5, 1242, 2208, "5.5-inch"),
    ]

    screenshot_names = [
        ("01-timer", "Timer Screen"),
        ("02-statistics", "Statistics"),
        ("03-achievements", "Achievements"),
        ("04-customization", "Customization"),
        ("05-insights", "Insights"),
    ]

    for size_name, width, height, folder in iphone_sizes:
        print(f"  Creating {size_name} screenshots...")
        for filename, label in screenshot_names:
            text = f"iPhone {size_name}\n{label}\n{width}×{height}"
            path = base_path / f"screenshots/iphone/{folder}/{filename}-PLACEHOLDER.png"
            create_placeholder(width, height, text, path)

    # iPad Screenshots
    print("\nCreating iPad screenshots...")
    ipad_sizes = [
        (12.9, 2048, 2732, "12.9-inch"),
        (11, 1668, 2388, "11-inch"),
    ]

    ipad_screenshot_names = [
        ("01-dashboard", "Dashboard"),
        ("02-statistics", "Statistics"),
        ("03-settings", "Settings"),
    ]

    for size_name, width, height, folder in ipad_sizes:
        print(f"  Creating {size_name} screenshots...")
        for filename, label in ipad_screenshot_names:
            text = f"iPad {size_name}\n{label}\n{width}×{height}"
            path = base_path / f"screenshots/ipad/{folder}/{filename}-PLACEHOLDER.png"
            create_placeholder(width, height, text, path)

    # Android Screenshots
    print("\nCreating Android screenshots...")
    android_width, android_height = 1080, 1920
    for filename, label in screenshot_names:
        text = f"Android Phone\n{label}\n{android_width}×{android_height}"
        path = base_path / f"screenshots/android/phone/{filename}-PLACEHOLDER.png"
        create_placeholder(android_width, android_height, text, path)

    # Feature Graphic
    print("\nCreating feature graphic...")
    create_placeholder(1024, 500, "Feature Graphic\nGoogle Play\n1024×500",
                      base_path / "feature-graphic/feature-graphic-PLACEHOLDER.png",
                      PINK_LIGHT)

    print("\n✅ All placeholder images created!")
    print("\nThese are PLACEHOLDER images showing required dimensions.")
    print("Replace them with your actual app screenshots and graphics.")
    print("\nNext steps:")
    print("1. Review VISUAL_ASSETS_GUIDE.md for complete instructions")
    print("2. Review ICON_DESIGN_SPECS.md for icon design guidelines")
    print("3. Review SCREENSHOT_SPECS.md for screenshot specifications")
    print("4. Create your actual assets using Figma, Canva, or hire a designer")
    print("5. Replace the PLACEHOLDER files with your real assets")

if __name__ == "__main__":
    main()

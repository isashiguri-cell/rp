import os
from PIL import Image, ImageDraw

OUT_DIR = "ChronoRift_RP/textures/items"
os.makedirs(OUT_DIR, exist_ok=True)

def make_32x_icon(filename, grid16, palette):
    img = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    px = img.load()
    for y in range(16):
        for x in range(16):
            ch = grid16[y][x]
            if ch in palette:
                r, g, b, a = palette[ch]
                # 32x32 объемная прорисовка с бликом и тенью на каждом 2x2 блоке
                px[x * 2, y * 2] = (min(255, r + 18), min(255, g + 18), min(255, b + 18), a)
                px[x * 2 + 1, y * 2] = (r, g, b, a)
                px[x * 2, y * 2 + 1] = (r, g, b, a)
                px[x * 2 + 1, y * 2 + 1] = (max(0, r - 22), max(0, g - 22), max(0, b - 22), a)
    img.save(os.path.join(OUT_DIR, filename))

# 1. Коса Смерти (32x32)
scythe_grid = [
    "...RRRRRRRRRR...",
    ".RRRRRRRRRRRRR..",
    "RRRR.......RRR..",
    "RR..........RR..",
    "............S...",
    "...........S....",
    "..........S.....",
    ".........S......",
    "........S.......",
    ".......S........",
    "......S.........",
    ".....S..........",
    "....S...........",
    "...S............",
    "..S.............",
    "................",
]
make_32x_icon("death_scythe.png", scythe_grid, {"R": (235, 25, 85, 255), "S": (65, 20, 95, 255)})

# 2. Шлем Бога (32x32)
helmet_grid = [
    "................",
    "....GGGGGGGG....",
    "...GGGGGGGGGG...",
    "..GGGGGGGGGGGG..",
    "..GGG..GG..GGG..",
    "..GGG..GG..GGG..",
    "..GG........GG..",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("god_helmet.png", helmet_grid, {"G": (255, 215, 40, 255)})

# 3. Нагрудник Бога (32x32)
chest_grid = [
    "................",
    "..GGG......GGG..",
    ".GGGGG....GGGGG.",
    ".GGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "...GGGGGGGGGG...",
    "...GGGGGGGGGG...",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("god_chestplate.png", chest_grid, {"G": (255, 215, 40, 255)})

# 4. Поножи Бога (32x32)
legs_grid = [
    "................",
    "...GGGGGGGGGG...",
    "...GGGGGGGGGG...",
    "...GGGG..GGGG...",
    "...GGGG..GGGG...",
    "...GGGG..GGGG...",
    "...GGGG..GGGG...",
    "...GGGG..GGGG...",
    "...GGGG..GGGG...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("god_leggings.png", legs_grid, {"G": (255, 215, 40, 255)})

# 5. Сапоги Бога (32x32)
boots_grid = [
    "................",
    "................",
    "................",
    "...GGG....GGG...",
    "...GGG....GGG...",
    "..GGGG....GGGG..",
    ".GGGGG....GGGGG.",
    ".GGGGG....GGGGG.",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("god_boots.png", boots_grid, {"G": (255, 215, 40, 255)})

# 6. Руна З5 (32x32)
rune_grid = [
    "................",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "..PP..CCCC..PP..",
    "..PP.CCCCCC.PP..",
    "..PP.CCCCCC.PP..",
    "..PP..CCCC..PP..",
    "...PPPPPPPPPP...",
    "....PPPPPPPP....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("rune_z5.png", rune_grid, {"P": (165, 45, 255, 255), "C": (0, 255, 245, 255)})

# 7. Хроно-Кристалл (32x32)
crystal_grid = [
    ".......CC.......",
    "......CCCC......",
    ".....CCCCCC.....",
    "....CCCCCCCC....",
    "...CCCCCCCCCC...",
    "..CCCCCCCCCCCC..",
    "...CCCCCCCCCC...",
    "....CCCCCCCC....",
    ".....CCCCCC.....",
    "......CCCC......",
    ".......CC.......",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("chrono_crystal.png", crystal_grid, {"C": (40, 245, 255, 255)})

# 8. Хроно-Компас (Книга Хроник и Меню Систем) (32x32)
compass_grid = [
    "................",
    "....GGGGGGGG....",
    "...GPPPPPPPPG...",
    "..GPPCCCCCCPPG..",
    "..GPCCCCCCCCPG..",
    "..GPCCCCCCCCPG..",
    "..GPPCCCCCCPPG..",
    "...GPPPPPPPPG...",
    "....GGGGGGGG....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
]
make_32x_icon("chrono_compass.png", compass_grid, {"G": (255, 200, 40, 255), "P": (90, 30, 140, 255), "C": (0, 255, 230, 255)})
print("32x32 textures generated successfully!")

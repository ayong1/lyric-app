from pathlib import Path
import math

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "output"
OUT_FILE = OUT_DIR / "lyric-app-tech-intro.pptx"
ICON = ROOT / "assets" / "icon.png"

BG = RGBColor(7, 12, 24)
PANEL = RGBColor(13, 22, 41)
PANEL_2 = RGBColor(18, 31, 56)
INK = RGBColor(238, 247, 255)
MUTED = RGBColor(142, 164, 190)
CYAN = RGBColor(46, 211, 255)
GREEN = RGBColor(29, 255, 142)
VIOLET = RGBColor(126, 106, 255)
RED = RGBColor(255, 87, 122)
LINE = RGBColor(42, 65, 98)


def set_bg(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG


def text(slide, content, x, y, w, h, size=24, color=INK, bold=False, align=None):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = content
    if align is not None:
        p.alignment = align
    run = p.runs[0]
    run.font.name = "Microsoft YaHei"
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    return box


def panel(slide, x, y, w, h, fill=PANEL, line=LINE):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill
    shp.line.color.rgb = line
    shp.line.width = Pt(1.1)
    return shp


def line(slide, x1, y1, x2, y2, color=LINE, width=1):
    shp = slide.shapes.add_connector(1, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    shp.line.color.rgb = color
    shp.line.width = Pt(width)
    return shp


def pill(slide, content, x, y, w, h, border=GREEN, fill=None, color=INK, size=15):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill or RGBColor(9, 24, 35)
    shp.line.color.rgb = border
    shp.line.width = Pt(1)
    tf = shp.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    p.text = content
    p.alignment = PP_ALIGN.CENTER
    run = p.runs[0]
    run.font.name = "Microsoft YaHei"
    run.font.size = Pt(size)
    run.font.bold = True
    run.font.color.rgb = color
    return shp


def chrome(slide, page):
    # subtle grid
    for x in [0.6, 2.2, 3.8, 5.4, 7.0, 8.6, 10.2, 11.8]:
        line(slide, x, 0.2, x, 7.3, RGBColor(15, 28, 49), 0.45)
    for y in [0.65, 1.85, 3.05, 4.25, 5.45, 6.65]:
        line(slide, 0.25, y, 13.05, y, RGBColor(15, 28, 49), 0.45)
    line(slide, 0.55, 0.45, 2.1, 0.45, GREEN, 2)
    line(slide, 11.2, 7.0, 12.8, 7.0, CYAN, 2)
    text(slide, f"LYRIC SEARCH APP / {page}", 0.55, 6.96, 2.4, 0.25, size=8, color=MUTED)


def title(slide, content, subtitle=None):
    text(slide, content, 0.75, 0.72, 8.8, 0.62, size=34, bold=True)
    if subtitle:
        text(slide, subtitle, 0.78, 1.38, 8.8, 0.38, size=15, color=MUTED)


def metric(slide, value, label, x, y, color):
    panel(slide, x, y, 2.55, 1.25, fill=RGBColor(10, 25, 42), line=color)
    text(slide, value, x + 0.25, y + 0.2, 1.8, 0.45, size=27, color=color, bold=True)
    text(slide, label, x + 0.25, y + 0.75, 2.0, 0.28, size=12, color=MUTED)


def bullets(slide, items, x, y, w, size=20, gap=0.58, accent=GREEN):
    for i, item in enumerate(items):
        line(slide, x, y + i * gap + 0.15, x + 0.18, y + i * gap + 0.15, accent, 2)
        text(slide, item, x + 0.32, y + i * gap, w, 0.32, size=size, color=INK)


def flow_node(slide, idx, name, desc, x, y, color):
    panel(slide, x, y, 2.25, 1.25, fill=PANEL_2, line=color)
    text(slide, f"0{idx}", x + 0.18, y + 0.16, 0.55, 0.22, size=10, color=color, bold=True)
    text(slide, name, x + 0.18, y + 0.43, 1.8, 0.28, size=19, color=INK, bold=True)
    text(slide, desc, x + 0.18, y + 0.82, 1.85, 0.22, size=10.5, color=MUTED)


def make():
    OUT_DIR.mkdir(exist_ok=True)
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # 1 Cover
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "01")
    pill(s, "PERSONAL PRODUCT / LYRICS ONLY", 0.78, 1.05, 3.1, 0.35, border=CYAN, color=CYAN, size=11)
    text(s, "只为查歌词而生", 0.78, 1.72, 6.0, 0.62, size=42, bold=True)
    text(s, "一个更轻、更快、更安静的录歌辅助 App", 0.82, 2.45, 7.2, 0.38, size=18, color=MUTED)
    text(s, "打开。搜索。看歌词。收藏。继续录。", 0.82, 3.28, 6.6, 0.52, size=27, color=GREEN, bold=True)
    panel(s, 8.45, 1.15, 3.15, 3.15, fill=RGBColor(9, 24, 37), line=GREEN)
    if ICON.exists():
        s.shapes.add_picture(str(ICON), Inches(9.05), Inches(1.75), width=Inches(1.95), height=Inches(1.95))
    text(s, "LYRIC\nSEARCH", 8.6, 4.65, 2.85, 0.8, size=28, color=INK, bold=True, align=PP_ALIGN.CENTER)
    line(s, 0.82, 4.58, 5.8, 4.58, CYAN, 1.5)
    metric(s, "1", "核心功能", 0.82, 5.1, GREEN)
    metric(s, "0", "多余入口", 3.65, 5.1, CYAN)
    metric(s, "快", "录歌查词效率", 6.48, 5.1, VIOLET)

    # 2 Pain
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "02")
    title(s, "用户痛点：查一句歌词，被迫走很多弯路", "真实场景来自录某音作品时的高频打断")
    panel(s, 0.9, 2.05, 5.3, 3.8, fill=PANEL, line=RED)
    text(s, "原来的路径", 1.25, 2.35, 2.2, 0.35, size=22, color=RED, bold=True)
    bullets(s, ["启动页等待", "广告弹窗", "VIP 提示", "歌词入口被打断", "录歌状态被消耗"], 1.25, 3.0, 4.2, size=20, gap=0.52, accent=RED)
    panel(s, 7.15, 2.05, 5.3, 3.8, fill=RGBColor(8, 30, 38), line=GREEN)
    text(s, "真正需要", 7.5, 2.35, 2.2, 0.35, size=22, color=GREEN, bold=True)
    text(s, "快速确认歌词\n然后立刻回到录制状态", 7.5, 3.25, 4.1, 0.9, size=31, color=INK, bold=True)
    text(s, "不是听歌软件，不是内容社区，\n只是一个更短的操作路径。", 7.55, 4.65, 4.1, 0.55, size=17, color=MUTED)

    # 3 Positioning
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "03")
    title(s, "产品定位：只解决一个问题", "把复杂音乐 App 里的一个小动作，拆成独立工具")
    text(s, "搜索歌词", 1.0, 2.05, 2.3, 0.42, size=28, color=GREEN, bold=True)
    line(s, 3.15, 2.28, 4.15, 2.28, CYAN, 2)
    text(s, "查看歌词", 4.35, 2.05, 2.3, 0.42, size=28, color=CYAN, bold=True)
    line(s, 6.5, 2.28, 7.5, 2.28, CYAN, 2)
    text(s, "收藏歌词", 7.7, 2.05, 2.3, 0.42, size=28, color=VIOLET, bold=True)
    line(s, 9.85, 2.28, 10.85, 2.28, CYAN, 2)
    text(s, "继续录制", 10.95, 2.05, 2.1, 0.42, size=28, color=INK, bold=True)
    panel(s, 1.05, 3.55, 11.15, 1.45, fill=RGBColor(10, 24, 40), line=GREEN)
    text(s, "设计原则", 1.45, 3.95, 1.8, 0.35, size=21, color=GREEN, bold=True)
    text(s, "不推荐、不打扰、不加复杂入口；只让用户最快看到歌词。", 3.0, 3.95, 8.5, 0.35, size=22, color=INK)
    pill(s, "小工具也可以很明确", 4.55, 5.85, 3.2, 0.42, border=CYAN, color=CYAN, size=15)

    # 4 Function Matrix
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "04")
    title(s, "核心能力矩阵", "功能不多，但每个都服务录歌效率")
    flow_node(s, 1, "实时搜索", "输入关键词快速找歌", 0.95, 2.0, GREEN)
    flow_node(s, 2, "歌词查看", "直接进入歌词页面", 3.78, 2.0, CYAN)
    flow_node(s, 3, "本地收藏", "下次录制不用重搜", 6.61, 2.0, VIOLET)
    flow_node(s, 4, "录制顺序", "按收藏慢慢练慢慢录", 9.44, 2.0, GREEN)
    for x in [3.2, 6.03, 8.86]:
        line(s, x, 2.63, x + 0.45, 2.63, LINE, 2)
    panel(s, 1.15, 4.35, 10.95, 1.35, fill=RGBColor(9, 22, 37), line=CYAN)
    text(s, "一句话总结", 1.5, 4.73, 1.7, 0.28, size=18, color=CYAN, bold=True)
    text(s, "把“录歌前查歌词”这件小事，从一堆弹窗和会员提示里拿出来。", 3.05, 4.68, 8.3, 0.38, size=22, color=INK, bold=True)

    # 5 Scenario
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "05")
    title(s, "使用场景：录制前的 30 秒", "效率提升来自减少干扰，而不是增加功能")
    panel(s, 0.95, 2.0, 5.3, 3.25, fill=PANEL, line=RED)
    text(s, "Before", 1.32, 2.35, 1.4, 0.35, size=22, color=RED, bold=True)
    bullets(s, ["打开音乐 App", "关弹窗", "避开会员提示", "找到歌词", "重新找回录制状态"], 1.35, 3.0, 4.1, size=18, gap=0.42, accent=RED)
    panel(s, 7.05, 2.0, 5.3, 3.25, fill=RGBColor(8, 30, 38), line=GREEN)
    text(s, "After", 7.42, 2.35, 1.4, 0.35, size=22, color=GREEN, bold=True)
    bullets(s, ["打开歌词 App", "搜索歌曲", "查看歌词", "开始录制", "需要就收藏"], 7.45, 3.0, 4.1, size=18, gap=0.42, accent=GREEN)
    text(s, "目标不是替代音乐软件，而是让录制流程更顺。", 2.1, 6.02, 9.2, 0.45, size=25, color=INK, bold=True, align=PP_ALIGN.CENTER)

    # 6 Roadmap
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "06")
    title(s, "后续优化方向", "保持克制，但把常用体验继续磨顺")
    panel(s, 1.05, 2.0, 3.35, 2.5, fill=PANEL_2, line=GREEN)
    text(s, "01", 1.35, 2.35, 0.5, 0.28, size=13, color=GREEN, bold=True)
    text(s, "收藏管理", 1.35, 2.8, 2.0, 0.35, size=25, bold=True)
    text(s, "给要录的歌曲排顺序，\n更像一个练歌清单。", 1.35, 3.45, 2.35, 0.52, size=16, color=MUTED)
    panel(s, 4.95, 2.0, 3.35, 2.5, fill=PANEL_2, line=CYAN)
    text(s, "02", 5.25, 2.35, 0.5, 0.28, size=13, color=CYAN, bold=True)
    text(s, "离线查看", 5.25, 2.8, 2.0, 0.35, size=25, bold=True)
    text(s, "提前缓存常用歌词，\n网络不好也不慌。", 5.25, 3.45, 2.35, 0.52, size=16, color=MUTED)
    panel(s, 8.85, 2.0, 3.35, 2.5, fill=PANEL_2, line=VIOLET)
    text(s, "03", 9.15, 2.35, 0.5, 0.28, size=13, color=VIOLET, bold=True)
    text(s, "界面打磨", 9.15, 2.8, 2.0, 0.35, size=25, bold=True)
    text(s, "继续减少干扰，\n让查词动作更轻。", 9.15, 3.45, 2.35, 0.52, size=16, color=MUTED)
    pill(s, "克制，不等于简陋", 4.95, 5.75, 3.35, 0.45, border=GREEN, color=GREEN, size=16)

    # 7 End
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s); chrome(s, "07")
    text(s, "一个很小的问题", 0.9, 1.2, 5.0, 0.55, size=34, color=MUTED, bold=True)
    text(s, "也值得被认真解决", 0.9, 1.88, 6.8, 0.7, size=46, color=INK, bold=True)
    text(s, "这款 App 没有宏大的目标。\n它只是想让喜欢唱歌的人，在录作品前少被打断几次。", 0.95, 3.05, 7.4, 0.85, size=23, color=MUTED)
    pill(s, "想看我的某音作品，可以去我的个人网站上找找", 0.95, 4.65, 5.65, 0.48, border=CYAN, color=CYAN, size=14)
    panel(s, 9.05, 1.55, 2.55, 2.55, fill=RGBColor(9, 24, 37), line=GREEN)
    if ICON.exists():
        s.shapes.add_picture(str(ICON), Inches(9.52), Inches(2.03), width=Inches(1.6), height=Inches(1.6))
    text(s, "THANKS", 8.6, 4.75, 3.45, 0.45, size=31, color=GREEN, bold=True, align=PP_ALIGN.CENTER)
    text(s, "LYRIC SEARCH APP", 8.6, 5.3, 3.45, 0.25, size=12, color=MUTED, align=PP_ALIGN.CENTER)

    prs.save(OUT_FILE)
    print(OUT_FILE)


if __name__ == "__main__":
    make()

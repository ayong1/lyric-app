from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "output"
OUT_FILE = OUT_DIR / "lyric-app-intro.pptx"
ICON = ROOT / "assets" / "icon.png"


BG = RGBColor(250, 250, 247)
INK = RGBColor(37, 37, 37)
MUTED = RGBColor(105, 105, 105)
GREEN = RGBColor(29, 185, 84)
DARK = RGBColor(26, 26, 46)
SOFT = RGBColor(236, 244, 238)
PINK = RGBColor(255, 237, 237)
YELLOW = RGBColor(255, 246, 214)


def set_bg(slide, color=BG):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_text(slide, text, x, y, w, h, size=24, color=INK, bold=False, align=None):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    if align is not None:
        p.alignment = align
    run = p.runs[0]
    run.font.name = "Microsoft YaHei"
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    return box


def add_pill(slide, text, x, y, w, h, fill_color, text_color=INK):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.color.rgb = fill_color
    tf = shape.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    p.text = text
    p.alignment = PP_ALIGN.CENTER
    run = p.runs[0]
    run.font.name = "Microsoft YaHei"
    run.font.size = Pt(18)
    run.font.bold = True
    run.font.color.rgb = text_color
    return shape


def add_card(slide, x, y, w, h, color):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.color.rgb = RGBColor(230, 230, 225)
    return shape


def add_footer(slide, page):
    add_text(slide, f"歌词小工具 / {page}", 0.55, 6.95, 2, 0.25, size=9, color=MUTED)


def add_bullets(slide, items, x, y, w, size=22, gap=0.56, color=INK):
    for idx, item in enumerate(items):
        add_text(slide, "•", x, y + idx * gap, 0.25, 0.28, size=size, color=GREEN, bold=True)
        add_text(slide, item, x + 0.32, y + idx * gap - 0.02, w, 0.38, size=size, color=color)


def make_ppt():
    OUT_DIR.mkdir(exist_ok=True)
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # 1
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "我做了一个", 0.8, 1.1, 4, 0.6, size=34, color=MUTED)
    add_text(slide, "只用来搜歌词的小 App", 0.8, 1.75, 7.4, 0.9, size=48, bold=True)
    add_text(slide, "不推荐歌曲，不搞花活。\n就是帮我录作品时少忘几句词。", 0.85, 3.0, 6.6, 1.05, size=25, color=MUTED)
    add_pill(slide, "打开  搜歌  看歌词  收藏", 0.85, 4.55, 4.3, 0.55, SOFT, GREEN)
    if ICON.exists():
        slide.shapes.add_picture(str(ICON), Inches(9.25), Inches(1.35), width=Inches(2.45), height=Inches(2.45))
    add_text(slide, "一个给自己用的小工具", 8.2, 4.25, 4.5, 0.5, size=22, color=INK, bold=True, align=PP_ALIGN.CENTER)
    add_text(slide, "它不厉害，但挺听话。", 8.15, 4.85, 4.55, 0.45, size=18, color=MUTED, align=PP_ALIGN.CENTER)
    add_footer(slide, "01")

    # 2
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "事情是这样的", 0.75, 0.65, 6, 0.55, size=34, bold=True)
    add_text(slide, "我平常喜欢唱歌，也会录一些作品发某音。", 0.78, 1.35, 8.5, 0.45, size=23, color=MUTED)
    add_card(slide, 0.85, 2.15, 3.55, 2.35, YELLOW)
    add_text(slide, "会唱旋律", 1.2, 2.55, 2.8, 0.45, size=28, bold=True)
    add_text(slide, "但歌词总会在关键时刻\n突然离家出走。", 1.2, 3.15, 2.8, 0.75, size=19, color=MUTED)
    add_card(slide, 4.9, 2.15, 3.55, 2.35, PINK)
    add_text(slide, "状态刚起来", 5.25, 2.55, 2.8, 0.45, size=28, bold=True)
    add_text(slide, "一句词卡住，录歌节奏\n就被打断了。", 5.25, 3.15, 2.8, 0.75, size=19, color=MUTED)
    add_card(slide, 8.95, 2.15, 3.55, 2.35, SOFT)
    add_text(slide, "只想确认歌词", 9.3, 2.55, 2.8, 0.45, size=28, bold=True)
    add_text(slide, "不是想逛推荐页，\n也不是想被弹窗教育。", 9.3, 3.15, 2.8, 0.75, size=19, color=MUTED)
    add_text(slide, "所以我需要的不是一个更大的音乐 App，而是一个更快的小入口。", 1.4, 5.55, 10.4, 0.45, size=24, color=INK, bold=True, align=PP_ALIGN.CENTER)
    add_footer(slide, "02")

    # 3
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "以前查歌词，经常像闯关", 0.75, 0.7, 8, 0.6, size=34, bold=True)
    add_bullets(
        slide,
        ["打开音乐 App，先等启动页", "关掉弹窗，再搜索歌曲", "点进去发现要会员", "再点歌词，又可能弹别的提示", "歌还没录，心情先掉一半"],
        1.15,
        1.8,
        6.8,
        size=24,
        gap=0.72,
    )
    add_card(slide, 8.45, 1.65, 3.75, 3.85, DARK)
    add_text(slide, "我的真实需求", 8.9, 2.15, 2.9, 0.4, size=25, color=RGBColor(255, 255, 255), bold=True, align=PP_ALIGN.CENTER)
    add_text(slide, "就一句话：\n\n快点让我看到歌词，\n我还要继续录。", 8.95, 2.95, 2.9, 1.65, size=23, color=RGBColor(255, 255, 255), align=PP_ALIGN.CENTER)
    add_footer(slide, "03")

    # 4
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "于是我把它做得很简单", 0.75, 0.7, 8, 0.6, size=34, bold=True)
    steps = [("01", "搜索", "输入歌名或关键词"), ("02", "查看", "点进去直接看歌词"), ("03", "收藏", "后面要录就先放起来"), ("04", "继续录", "少一点打断，多一点顺手")]
    for i, (num, title, desc) in enumerate(steps):
        x = 0.9 + i * 3.05
        add_card(slide, x, 2.0, 2.55, 2.65, SOFT if i % 2 == 0 else YELLOW)
        add_text(slide, num, x + 0.25, 2.25, 0.8, 0.35, size=18, color=GREEN, bold=True)
        add_text(slide, title, x + 0.25, 2.85, 2.05, 0.45, size=30, bold=True)
        add_text(slide, desc, x + 0.25, 3.55, 2.05, 0.55, size=18, color=MUTED)
    add_text(slide, "没有社区，没有榜单，没有复杂入口。够用，就很好。", 1.15, 5.65, 10.8, 0.45, size=25, color=INK, bold=True, align=PP_ALIGN.CENTER)
    add_footer(slide, "04")

    # 5
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "我想保留的感觉", 0.75, 0.7, 7, 0.6, size=34, bold=True)
    add_card(slide, 1.0, 1.75, 5.1, 4.4, RGBColor(255, 255, 255))
    add_text(slide, "打开之后", 1.45, 2.15, 3.8, 0.45, size=27, bold=True)
    add_text(slide, "不催你开会员\n不把你带去别的地方\n不让你在录歌前先消耗耐心", 1.45, 2.95, 4.2, 1.4, size=22, color=MUTED)
    add_card(slide, 7.15, 1.75, 5.1, 4.4, SOFT)
    add_text(slide, "它只做一件事", 7.6, 2.15, 3.8, 0.45, size=27, bold=True)
    add_text(slide, "把歌词找出来\n安安静静摆在那里\n等我把作品录完", 7.6, 2.95, 4.2, 1.4, size=22, color=MUTED)
    add_pill(slide, "小一点，轻一点，顺手一点", 4.65, 6.45, 4.05, 0.48, GREEN, RGBColor(255, 255, 255))
    add_footer(slide, "05")

    # 6
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "适合谁用？", 0.75, 0.7, 5, 0.6, size=34, bold=True)
    add_bullets(
        slide,
        ["平时喜欢唱歌的人", "录视频、录翻唱、练歌时容易忘词的人", "只想快速看歌词，不想被打断的人", "想把要录的歌先收藏排个小队的人"],
        1.15,
        1.8,
        8.8,
        size=25,
        gap=0.78,
    )
    add_text(slide, "它不是万能的音乐软件，只是一个很具体的小帮手。", 1.15, 5.6, 10, 0.5, size=27, bold=True)
    add_text(slide, "但有些时候，具体就已经很好用了。", 1.15, 6.15, 8, 0.4, size=21, color=MUTED)
    add_footer(slide, "06")

    # 7
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(slide)
    add_text(slide, "最后", 0.75, 0.75, 4, 0.6, size=34, bold=True)
    add_text(slide, "这个 App 是我从自己的小麻烦里做出来的。", 0.85, 1.65, 8, 0.45, size=25, color=INK)
    add_text(slide, "不高大上，也不复杂。\n它只是让我在录某音作品的时候，少被打断几次。", 0.85, 2.45, 8.6, 1.0, size=27, color=INK, bold=True)
    add_text(slide, "如果你也喜欢唱歌，或者也被查歌词这件小事烦到过，\n希望它也能帮你省一点时间。", 0.85, 4.05, 8.8, 0.8, size=23, color=MUTED)
    add_pill(slide, "想看我的某音作品，可以去我的个人网站上找找", 0.85, 5.65, 6.7, 0.55, YELLOW)
    if ICON.exists():
        slide.shapes.add_picture(str(ICON), Inches(10.0), Inches(1.95), width=Inches(1.8), height=Inches(1.8))
    add_text(slide, "谢谢观看", 9.0, 4.25, 3.8, 0.55, size=30, bold=True, align=PP_ALIGN.CENTER)
    add_footer(slide, "07")

    prs.save(OUT_FILE)
    print(OUT_FILE)


if __name__ == "__main__":
    make_ppt()

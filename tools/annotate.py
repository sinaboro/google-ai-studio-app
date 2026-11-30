"""annotate.py - 교안 화면 캡처에 개인 정보 가림 + "여기를 보세요" 분홍 상자를 그린다.

    python tools/annotate.py            # tools/annot_base/*.jpg (원본) → docs/images/*.jpg (가리고 상자 그린 것)
    python tools/annotate.py --sheet    # 확인용으로 6장씩 모은 미리보기(tools/annot_preview)도 만든다

원본(annot_base)은 고치지 않는다. 위치를 바꾸려면 아래 MASKS · BOXES 의 좌표만 고치고 다시 실행한다.
좌표는 원본 그림의 픽셀 (왼쪽, 위, 오른쪽, 아래). AI Studio 캡처는 1568x726, HTML 판(31~33)은 800 폭.
react-spring-msa-deploy/tools/annotate.py 를 고쳐 쓴 것 (가림 기능을 더했다).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BASE = ROOT / "tools" / "annot_base"
OUT = ROOT / "docs" / "images"
PINK = (255, 32, 140)
MASK_FILL = (214, 218, 224)

EMAIL = (6, 678, 174, 712)  # 왼쪽 아래 계정 이메일 칸

# 그림 → 가릴 곳 (계정 이메일 · 프로필 사진 · 내 검색 기록)
MASKS = {
    "01_home.jpg": [EMAIL],
    "02_mode.jpg": [EMAIL],
    "03_prompt.jpg": [EMAIL],
    "17_google_map.jpg": [(1518, 6, 1562, 48), (2, 262, 62, 336)],
    "29_my_apps.jpg": [EMAIL],
    "30_rate_limit.jpg": [EMAIL],
    # 9~10장 GitHub 화면: 오른쪽 위 프로필 그림
    **{n: [(1472, 12, 1514, 52)] for n in ["50_gh_new_repo.jpg", "52_gh_empty_repo.jpg", "53_gh_upload_page.jpg",
        "54_gh_uploaded.jpg", "55_gh_pages_before.jpg", "56_gh_pages_source.jpg", "57_gh_pages_actions.jpg",
        "60_gh_actions_running.jpg", "61_gh_run_success.jpg", "62_gh_pages_live.jpg"]},
    "58_gh_new_workflow.jpg": [(1472, 0, 1514, 24)],
    "59_gh_commit_dialog.jpg": [(1472, 0, 1514, 24)],
    # 11장: 게임 + Render (Render 작업 공간 이름에 이름이 들어 있어 가림)
    "70_game_prompt.jpg": [(6, 724, 174, 758)],
    "80_game_new_repo.jpg": [(1472, 0, 1514, 24)],
    "81_game_repo.jpg": [(1472, 12, 1514, 52)],
    **{n: [(56, 6, 214, 38)] for n in ["82_render_dashboard.jpg", "83_render_new_menu.jpg", "84_render_pick_repo.jpg",
        "85_render_form_top.jpg", "86_render_build_settings.jpg", "87_render_deploy_btn.jpg", "88_render_building.jpg",
        "89_render_live_log.jpg", "90_render_service.jpg", "99_render_autodeploy.jpg"]},
    # 2026-11-30 새 판 (앱 ① 점심 메뉴 룰렛): 이메일 · GitHub 프로필 · Render 작업 공간 이름 가림
    **{n: [EMAIL] for n in ["r01_home.jpg", "r03_prompt.jpg", "r37_my_apps.jpg"]},
    **{n: [(1474, 12, 1512, 52)] for n in ["r20_gh_new_repo.jpg", "r22_gh_empty_repo.jpg",
        "r23_gh_upload_page.jpg", "r24_gh_uploaded.jpg"]},
    **{n: [(56, 6, 214, 38)] for n in ["r25_render_dashboard.jpg", "r26_render_new_menu.jpg", "r27_render_pick_repo.jpg",
        "r28_render_form_top.jpg", "r29_render_build_settings.jpg", "r30_render_deploy_btn.jpg", "r31_render_building.jpg",
        "r32_render_live_log.jpg", "r33_render_service.jpg"]},
}

# 그림 → 강조할 상자 목록
BOXES = {
    "01_home.jpg": [(8, 166, 172, 190), (512, 292, 1224, 406)],
    "02_mode.jpg": [(933, 350, 1044, 376), (838, 381, 1044, 494)],
    "03_prompt.jpg": [(516, 283, 1090, 372), (1184, 387, 1210, 413)],
    "04_generating.jpg": [(8, 336, 215, 384)],
    "05_editing_files.jpg": [(8, 336, 215, 384), (13, 400, 427, 491)],
    "06_first_app.jpg": [(8, 350, 415, 470), (448, 60, 525, 85), (531, 60, 559, 85)],
    "07_form.jpg": [(516, 287, 786, 318), (516, 395, 793, 436), (516, 480, 793, 582)],
    "08_form_button.jpg": [(516, 462, 793, 510), (516, 529, 793, 568)],
    "09_loading.jpg": [(516, 529, 793, 568)],
    "10_error.jpg": [(840, 246, 1502, 394), (1470, 704, 1502, 723)],
    "11_console_503.jpg": [(606, 594, 925, 614), (606, 648, 700, 670)],
    "12_result_top.jpg": [(850, 262, 1300, 410), (840, 447, 1032, 483), (1318, 268, 1482, 298)],
    "13_result_cards.jpg": [(840, 213, 1050, 458)],
    "14_change_request.jpg": [(8, 616, 430, 680), (398, 684, 421, 708)],
    "15_change_done.jpg": [(25, 326, 405, 368), (8, 418, 415, 470), (8, 480, 415, 500)],
    "16_map_buttons.jpg": [(857, 370, 1484, 406)],
    "17_google_map.jpg": [(85, 214, 205, 238), (85, 492, 300, 512)],
    "18_disclaimer.jpg": [(840, 547, 1502, 587)],
    "19_code_view.jpg": [(481, 60, 545, 85), (449, 132, 590, 505)],
    "20_server_key.jpg": [(455, 447, 585, 465), (614, 446, 960, 512)],
    "21_server_prompt.jpg": [(614, 168, 1560, 390), (614, 441, 830, 456)],
    "22_export_menu.jpg": [(1490, 60, 1552, 85), (1386, 92, 1560, 215)],
    "23_share.jpg": [(1132, 104, 1553, 129), (1132, 676, 1553, 706)],
    "24_publish_intro.jpg": [(1215, 432, 1470, 512), (1217, 537, 1469, 566)],
    "25_publish_billing.jpg": [(1132, 100, 1330, 120), (1190, 470, 1496, 518)],
    "26_versions.jpg": [(1132, 128, 1553, 236), (1132, 676, 1553, 706)],
    "27_github.jpg": [(1243, 481, 1431, 507)],
    "28a_device_menu.jpg": [(886, 62, 908, 84), (888, 92, 1036, 168)],
    "28_mobile.jpg": [(852, 128, 1158, 668)],
    "29_my_apps.jpg": [(8, 193, 172, 216), (462, 145, 1285, 192)],
    "30_rate_limit.jpg": [(480, 42, 538, 62), (296, 334, 1440, 368)],
    # 8장: HTML 한 파일판 (800 폭 캡처)
    "31_html_open.jpg": [(96, 43, 668, 64), (712, 45, 788, 62)],
    "32_html_nokey.jpg": [(96, 41, 660, 63), (293, 208, 772, 228)],
    "33_html_badkey.jpg": [(293, 208, 622, 228)],
    # 8장: GitHub Pages 용으로 바꾸기
    "40_deploy_request.jpg": [(8, 545, 430, 678), (398, 684, 421, 708)],
    "41_deploy_done.jpg": [(25, 122, 405, 267), (496, 166, 1502, 260)],
    "42_deploy_yml.jpg": [(455, 133, 590, 190), (614, 160, 760, 220), (614, 505, 880, 645)],
    "44_preview_keyfocus.jpg": [(636, 182, 1360, 218)],
    "45_fix_request.jpg": [(8, 600, 430, 676), (626, 511, 782, 526)],
    "46_fix_done.jpg": [(25, 288, 405, 348), (8, 400, 415, 470)],
    # 9장: GitHub 저장소 만들고 올리기 (1536x711)
    "50_gh_new_repo.jpg": [(566, 245, 1114, 277), (411, 366, 1114, 398)],
    "51_gh_create_btn.jpg": [(989, 263, 1097, 294), (1050, 346, 1097, 376), (978, 551, 1114, 582)],
    "52_gh_empty_repo.jpg": [(355, 539, 489, 555)],
    "53_gh_upload_page.jpg": [(155, 165, 1370, 441), (219, 686, 357, 711)],
    "54_gh_uploaded.jpg": [(155, 295, 1058, 620)],
    # 10장: Pages 켜고 배포 · 접속
    "55_gh_pages_before.jpg": [(950, 60, 1040, 92), (450, 288, 630, 319)],
    "56_gh_pages_source.jpg": [(458, 333, 765, 404)],
    "57_gh_pages_actions.jpg": [(450, 349, 588, 381), (770, 399, 871, 416)],
    "58_gh_new_workflow.jpg": [(337, 90, 872, 122), (1366, 90, 1508, 122)],
    "59_gh_commit_dialog.jpg": [(544, 184, 992, 216), (860, 570, 992, 601)],
    "60_gh_actions_running.jpg": [(412, 60, 492, 92), (360, 295, 760, 345)],
    "61_gh_run_success.jpg": [(676, 228, 760, 272), (381, 431, 957, 501)],
    "62_gh_pages_live.jpg": [(466, 233, 880, 254), (1033, 237, 1140, 268)],
    "63_site_open.jpg": [(290, 88, 1140, 126)],
    "64_site_badkey.jpg": [(646, 316, 1092, 332)],
    "65_site_mobile.jpg": [(34, 162, 716, 656)],
    # 11장: 키 없는 게임 만들어 Render 배포
    "70_game_prompt.jpg": [(516, 377, 1205, 410), (1184, 428, 1210, 452)],
    "71_game_generating.jpg": [(8, 445, 215, 492), (13, 510, 427, 600)],
    "72_game_title.jpg": [(8, 250, 415, 465), (849, 541, 1160, 583)],
    "73_game_play.jpg": [(712, 115, 822, 135), (1056, 102, 1332, 133), (638, 639, 1370, 690)],
    "74_game_caught.jpg": [(1178, 348, 1296, 378), (638, 639, 1370, 690)],
    "75_game_over.jpg": [(822, 176, 1187, 619)],
    "76_game_code.jpg": [(449, 132, 590, 545)],
    "77_game_fix_request.jpg": [(8, 600, 430, 676), (455, 487, 590, 503)],
    "78_game_fix_done.jpg": [(25, 325, 405, 368), (8, 415, 415, 470)],
    "80_game_new_repo.jpg": [(566, 219, 1114, 251), (411, 340, 1114, 372)],
    "81_game_repo.jpg": [(155, 295, 1058, 580)],
    "82_render_dashboard.jpg": [(1306, 8, 1372, 36)],
    "83_render_new_menu.jpg": [(1213, 62, 1352, 86)],
    "84_render_pick_repo.jpg": [(548, 247, 790, 268)],
    "85_render_form_top.jpg": [(541, 258, 1517, 291), (541, 396, 1517, 428), (541, 572, 1517, 604)],
    "86_render_build_settings.jpg": [(541, 278, 1517, 310), (541, 345, 1517, 380)],
    "87_render_deploy_btn.jpg": [(39, 230, 1517, 518), (39, 621, 165, 660)],
    "88_render_building.jpg": [(280, 128, 420, 172)],
    "89_render_live_log.jpg": [(280, 128, 470, 172), (380, 637, 530, 655)],
    "90_render_service.jpg": [(279, 185, 500, 202), (572, 160, 617, 176)],
    "91_site_game_title.jpg": [(628, 507, 940, 549)],
    "92_site_game_play.jpg": [(496, 22, 601, 42), (418, 664, 1150, 716)],
    # 11장 따라 하기 8 · 9: 기능 더하기 · 다시 배포
    "94_game_feat1_request.jpg": [(8, 580, 430, 676)],
    "95_game_feat1_done.jpg": [(8, 300, 415, 465), (845, 327, 1164, 520)],
    "96_game_combo.jpg": [(715, 113, 895, 131), (898, 340, 1110, 440)],
    "97_game_feat2_request.jpg": [(8, 565, 430, 676), (610, 350, 1060, 500)],
    "98_game_feat2_done.jpg": [(8, 330, 415, 465), (845, 430, 1164, 525)],
    "99_render_autodeploy.jpg": [(279, 388, 1516, 438)],
    "100_site_stage2.jpg": [(490, 20, 526, 38), (970, 318, 1075, 350)],
    "101_site_churu.jpg": [(598, 450, 695, 530), (365, 668, 1202, 718)],
    "102_site_gameover_top5.jpg": [(621, 260, 946, 348), (621, 362, 946, 428)],
    # 새 판 1~5장: 점심 메뉴 룰렛 (AI Studio 1568x726, GitHub 1536x711)
    "r01_home.jpg": [(8, 166, 172, 190), (512, 292, 1224, 406)],
    "r03_prompt.jpg": [(516, 283, 1124, 372), (1184, 387, 1210, 413)],
    "r04_generating.jpg": [(8, 336, 200, 352)],
    "r05_editing_files.jpg": [(8, 336, 200, 352), (13, 400, 427, 470)],
    "r06_first_app.jpg": [(690, 14, 850, 40), (8, 350, 415, 470), (340, 477, 415, 502)],
    "r07_spinning.jpg": [(636, 583, 955, 629), (1024, 237, 1403, 383)],
    "r08_result.jpg": [(1024, 197, 1403, 357)],
    "r09_feat1_request.jpg": [(8, 598, 430, 676), (398, 684, 421, 708)],
    "r10_feat1_done.jpg": [(1018, 385, 1398, 655)],
    "r11_menu_edited.jpg": [(700, 270, 785, 400), (1212, 545, 1398, 585)],
    "r12_feat2_request.jpg": [(8, 585, 430, 676)],
    "r13_feat2_done.jpg": [(816, 168, 1182, 212), (1212, 612, 1398, 652)],
    "r14_dinner_result.jpg": [(940, 172, 1056, 208), (1018, 240, 1398, 398)],
    "r16_package_before.jpg": [(632, 301, 790, 317), (632, 393, 760, 420), (632, 510, 760, 551), (632, 562, 800, 578)],
    "r17_prep_request.jpg": [(8, 563, 430, 676)],
    "r18_prep_done.jpg": [(13, 216, 415, 300), (8, 350, 415, 470)],
    "r19_export_menu.jpg": [(1490, 60, 1552, 85), (1386, 178, 1560, 215)],
    "r20_gh_new_repo.jpg": [(565, 245, 1115, 298), (989, 501, 1098, 533)],
    "r21_gh_create_btn.jpg": [(978, 551, 1115, 582)],
    "r22_gh_empty_repo.jpg": [(354, 539, 489, 555)],
    "r23_gh_upload_page.jpg": [(155, 165, 1370, 441), (219, 686, 357, 711)],
    "r24_gh_uploaded.jpg": [(155, 295, 1058, 620)],
    "r25_render_dashboard.jpg": [(1306, 8, 1372, 36)],
    "r26_render_new_menu.jpg": [(1213, 62, 1352, 86)],
    "r27_render_pick_repo.jpg": [(548, 247, 770, 268)],
    "r28_render_form_top.jpg": [(541, 257, 1517, 291), (541, 571, 1517, 604)],
    "r29_render_build_settings.jpg": [(541, 327, 1517, 359), (541, 395, 1517, 428)],
    "r30_render_deploy_btn.jpg": [(39, 230, 1517, 518), (39, 620, 166, 661)],
    "r31_render_building.jpg": [(279, 128, 420, 172)],
    "r32_render_live_log.jpg": [(279, 128, 470, 172), (380, 638, 540, 656)],
    "r33_render_service.jpg": [(279, 184, 505, 203), (552, 160, 598, 176)],
    "r35_site_snack.jpg": [(846, 78, 962, 114), (804, 182, 1183, 342)],
    "r37_my_apps.jpg": [(8, 193, 172, 216), (462, 140, 1285, 192)],
}

FONT = None
for cand in ("C:/Windows/Fonts/malgunbd.ttf", "C:/Windows/Fonts/malgun.ttf"):
    if Path(cand).exists():
        FONT = cand
        break


def mask(im, rect):
    """개인 정보 자리를 회색으로 덮고 '가림' 이라고 쓴다 (흐림은 다시 읽힐 수 있어 칠한다)."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = rect
    d.rounded_rectangle(rect, radius=6, fill=MASK_FILL)
    h = y1 - y0
    if FONT and h >= 18 and x1 - x0 >= 40:
        f = ImageFont.truetype(FONT, max(11, min(16, h - 10)))
        tw = d.textlength("가림", font=f)
        d.text(((x0 + x1 - tw) / 2, (y0 + y1) / 2), "가림", fill=(110, 116, 125), font=f, anchor="lm")


def draw(name):
    im = Image.open(BASE / name).convert("RGB")
    for rect in MASKS.get(name, []):
        mask(im, rect)
    d = ImageDraw.Draw(im)
    # 선 굵기: PDF 에 줄어 들어갈 비율을 계산해서 종이 위에서 약 2.6pt 가 되게 한다
    shown = min(424, im.width * 0.55)
    w = max(3, round(2.6 * im.width / shown))
    for x0, y0, x1, y1 in BOXES.get(name, []):
        bw = max(3, min(w, round(min(x1 - x0, y1 - y0) / 4)))
        g = bw // 2 + 2
        d.rounded_rectangle((x0 - g, y0 - g, x1 + g, y1 + g), radius=bw * 3, outline=PINK, width=bw)
    im.save(OUT / name, quality=92)
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    for src in sorted(BASE.glob("*.jpg")):
        made.append((src.name, draw(src.name)))
    for name in set(BOXES) | set(MASKS):
        if not (BASE / name).exists():
            print("원본 없음:", name)
    print(f"그림 {len(made)}장")
    if "--sheet" in sys.argv:
        sheet_dir = ROOT / "tools" / "annot_preview"
        sheet_dir.mkdir(exist_ok=True)
        for k in range(0, len(made), 6):
            group = made[k:k + 6]
            sheet = Image.new("RGB", (1540, 3 * 380), "white")
            for i, (_, im) in enumerate(group):
                t = im.copy()
                t.thumbnail((760, 360))
                sheet.paste(t, ((i % 2) * 770, (i // 2) * 380))
            sheet.save(sheet_dir / f"sheet{k // 6}.jpg", quality=85)


if __name__ == "__main__":
    main()

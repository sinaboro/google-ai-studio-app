"""make_figures.py - 교안 개념 그림 (docs/images/fig_*.png) 을 그린다.

    python tools/make_figures.py
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

plt.rcParams["font.family"] = "Malgun Gothic"
OUT = Path(__file__).resolve().parent.parent / "docs" / "images"


def box(ax, x, y, w, h, title, lines, color):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.08",
                                fc=color + "22", ec=color, lw=2))
    ax.text(x + w / 2, y + h - 0.22, title, ha="center", va="top", fontsize=12.5, weight="bold", color=color)
    for i, t in enumerate(lines):
        ax.text(x + w / 2, y + h - 0.68 - i * 0.36, t, ha="center", va="top", fontsize=9.6, color="#333")


def arrow(ax, x0, y0, x1, y1, label, dy=0.12):
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle="-|>", lw=1.8, color="#555"))
    ax.text((x0 + x1) / 2, (y0 + y1) / 2 + dy, label, ha="center", va="bottom", fontsize=9, color="#444")


def fig_build_flow():
    """AI Studio Build 가 앱을 만드는 흐름: 나 → Build 의 Gemini → 앱(화면+서버) → Gemini API"""
    fig, ax = plt.subplots(figsize=(10, 3.6), dpi=200)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 3.6)
    ax.axis("off")
    box(ax, 0.1, 0.9, 1.9, 1.9, "나 (학생)", ["프롬프트로", "원하는 앱을 설명", "수정도 대화로"], "#e8590c")
    box(ax, 2.6, 0.9, 2.2, 1.9, "AI Studio Build", ["Gemini 가", "코드 파일을", "직접 만들고 고침"], "#1a73e8")
    box(ax, 5.4, 0.9, 2.2, 1.9, "만들어진 앱", ["화면: App.tsx 등", "서버: server.ts", "(API 키는 서버에)"], "#2b8a3e")
    box(ax, 8.2, 0.9, 1.7, 1.9, "Gemini API", ["일정을", "JSON 으로", "만들어 줌"], "#7048e8")
    arrow(ax, 2.0, 1.85, 2.6, 1.85, "요청")
    arrow(ax, 4.8, 1.85, 5.4, 1.85, "코드")
    arrow(ax, 7.6, 2.15, 8.2, 2.15, "질문")
    arrow(ax, 8.2, 1.45, 7.6, 1.45, "답", dy=-0.42)
    ax.text(5, 0.35, "① 앱을 만들 때 쓰는 Gemini 와  ② 앱 안에서 일정을 만드는 Gemini 는 서로 다른 일이다",
            ha="center", fontsize=10, color="#b5245e", weight="bold")
    fig.savefig(OUT / "fig_build_flow.png", bbox_inches="tight", facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    fig_build_flow()
    print("그림 완료")

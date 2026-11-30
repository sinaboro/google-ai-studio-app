r"""build_site.py - GitHub Pages 용 웹 교안을 만든다.

    python tools\build_site.py

docs/guide/*.md (PDF 와 같은 원고) 를 HTML 로 바꿔
  docs/index.html          첫 화면 (목차 · PDF · 프롬프트 모음 · 실습 결과물)
  docs/guide/chNN.html     장별 화면 (코드 · 프롬프트 상자마다 [복사] 단추)
  docs/prompts.html        프롬프트 모음 (번호는 PDF 의 '프롬프트 n' 과 같다)
를 만든다. GitHub Pages 는 main 브랜치의 /docs 폴더를 공개한다.
react-spring-msa-deploy 의 build_site.py 를 이 교안에 맞게 줄여 고친 것이다.
"""
import html
import re
from pathlib import Path
from urllib.parse import quote

import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
GUIDE = DOCS / "guide"
REPO = "sinaboro/google-ai-studio-app"
TITLE = "Google AI Studio 앱 만들기"
PDF = "Google_AI_Studio_앱만들기_학습교안.pdf"
INTRO = ("코딩을 몰라도 우리말 프롬프트만으로 웹 앱을 만들고(Google AI Studio Build), GitHub + Render 로 내 주소에 배포해 "
         "친구 휴대폰에서도 열어 보는 생초보용 교안입니다. 두 앱 모두 <b>API 키가 필요 없습니다.</b> "
         "프롬프트 상자의 <b>[복사]</b> 단추를 눌러 그대로 붙여 넣으세요.")
DEMOS = [("오늘 뭐 먹지? 점심 메뉴 룰렛 (Render)", "https://lunch-roulette-ccyq.onrender.com", "2~5장"),
         ("집사 몰래 사고 치기 (고양이 게임, Render)", "https://cat-mischief-game.onrender.com", "6~7장")]

PROMPTS = []   # (번호, 장 제목, 글, 장 파일)


def web_name(md_file):
    """00_과정안내.md → ch00, A_자주_나는_문제.md → appA"""
    head = md_file.stem.split("_")[0]
    return f"ch{head}" if head.isdigit() else f"app{head}"


def chapters():
    out = []
    for f in sorted(GUIDE.glob("*.md")):
        md = f.read_text(encoding="utf-8")
        title = re.search(r"^# (.+)$", md, re.M)[1]
        shot = re.search(r"!\[[^\]]*\]\(\.\./images/((?!fig_)[^)]+)\)", md)
        out.append(dict(md=md, title=title, name=web_name(f), thumb=shot[1] if shot else None))
    return out


def slug(value, sep):
    return re.sub(r"\s+", "-", re.sub(r"[^\w\s가-힣-]", "", value)).strip("-").lower()


def prompt_html(n, text):
    return (f'\n<div class="prompt" id="p{n}"><div class="ph"><b>프롬프트 {n}</b> · [복사] 를 눌러 AI Studio 채팅 칸에 붙여 넣기</div>'
            f'<pre><code class="language-plaintext">{html.escape(text)}</code></pre></div>\n')


def prepare(md, ch):
    """```prompt 상자를 번호 붙은 HTML 로 바꾸고, 목록 앞 빈 줄 등 python-markdown 이 잘 읽게 다듬는다"""
    def repl(m):   # 프롬프트는 자리표(@@PROMPTn@@)로 바꿔 두고, markdown 변환이 끝난 뒤 HTML 로 끼운다 (글자가 바뀌지 않게)
        PROMPTS.append((len(PROMPTS) + 1, ch["title"], m[1].rstrip("\n"), ch["name"]))
        return f"\n@@PROMPT{len(PROMPTS)}@@\n"
    md = re.sub(r"```prompt\n(.*?)```", repl, md, flags=re.S)
    out, in_code = [], False
    for line in md.split("\n"):
        if line.startswith("```"):
            in_code = not in_code
            if in_code and out and out[-1].strip():
                out.append("")
            out.append(line)
            continue
        if not in_code:
            prev = out[-1] if out else ""
            if re.match(r"^(\d+\.|[-*]) ", line) and prev.strip() and not re.match(r"^\s*(\d+\.|[-*]) ", prev):
                out.append("")
        out.append(line)
    return "\n".join(out)


def to_html(md, ch):
    conv = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "sane_lists"],
                             extension_configs={"toc": {"slugify": slug}})
    body = conv.convert(prepare(md, ch))
    body = re.sub(r"<p>@@PROMPT(\d+)@@</p>", lambda m: prompt_html(int(m[1]), PROMPTS[int(m[1]) - 1][2]), body)
    body = re.sub(r'<p><img alt="([^"]*)" src="([^"]+)" ?/?></p>',
                  lambda m: (f'<figure><a href="{m[2]}" target="_blank"><img src="{m[2]}" alt="{m[1]}" loading="lazy"></a>'
                             f'<figcaption>{m[1]}</figcaption></figure>'), body)
    body = body.replace("<blockquote>", '<blockquote class="note">')
    body = body.replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
    body = body.replace("<li>☐ ", '<li class="chk">☐ ')
    return body


CSS = """
:root{--ink:#1f2328;--sub:#59636e;--line:#e3e6ea;--bg:#f7f8fa;--card:#fff;--navy:#1f3a5f;--acc:#1a73e8;--acc2:#e8590c;
--note:#fff7e8;--noteline:#e8890c;--code:#f3f5f7;--link:#0969da;--pbg:#f2f7ff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--ink:#e6edf3;--sub:#9da7b3;--line:#30363d;--bg:#0f141a;
--card:#161b22;--navy:#0b1017;--note:#2a2012;--noteline:#c77a14;--code:#1b222b;--link:#58a6ff;--pbg:#14213a}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.75 "Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif;word-break:keep-all}
a{color:var(--link)}img{max-width:100%;height:auto}
header.top{background:var(--navy);color:#fff;position:sticky;top:0;z-index:5}
header.top .in{max-width:1180px;margin:0 auto;padding:10px 16px;display:flex;gap:10px;align-items:center}
header.top a{color:#fff;text-decoration:none}.logo{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
header.top .sp{flex:1}header.top .btn{font-size:14px;border:1px solid #ffffff55;border-radius:8px;padding:4px 10px;white-space:nowrap}
.wrap{max-width:1180px;margin:0 auto;padding:0 16px}
.doc{display:grid;grid-template-columns:250px minmax(0,1fr);gap:32px;padding:24px 16px 60px;max-width:1180px;margin:0 auto}
.side{position:sticky;top:64px;align-self:start;max-height:calc(100vh - 80px);overflow:auto;font-size:14px}
.side a{display:block;padding:5px 10px;border-radius:6px;color:var(--ink);text-decoration:none;line-height:1.45}
.side a.on{background:var(--acc);color:#fff;font-weight:700}.side a:hover:not(.on){background:var(--line)}
.side .other{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
article{min-width:0}
article h1{font-size:28px;line-height:1.35;margin:0 0 20px;padding-bottom:12px;border-bottom:4px solid var(--acc)}
article h2{font-size:22px;margin:40px 0 12px;padding-left:10px;border-left:5px solid var(--acc2)}
article h3{font-size:18px;margin:28px 0 8px}
figure{margin:18px 0;text-align:center}figure img{border:1px solid var(--line);border-radius:8px;background:#fff}
figcaption{font-size:13px;color:var(--sub);margin-top:6px}
.tbl{overflow-x:auto;margin:14px 0}table{border-collapse:collapse;width:100%;font-size:15px}
th{background:var(--navy);color:#fff;text-align:left}th,td{padding:7px 10px;border:1px solid var(--line);vertical-align:top}
blockquote.note{margin:16px 0;padding:10px 16px;background:var(--note);border-left:5px solid var(--noteline);border-radius:6px}
blockquote.note p{margin:6px 0}
li.chk{list-style:none;margin-left:-18px}
code{background:var(--code);padding:1px 5px;border-radius:4px;font-family:Consolas,"D2Coding",monospace;font-size:.92em}
pre{position:relative;background:var(--code);padding:34px 14px 12px;border-radius:8px;overflow-x:auto;border:1px solid var(--line)}
pre code{background:none;padding:0;font-size:14px;line-height:1.55}
.prompt{margin:18px 0;border:2px solid var(--acc);border-radius:10px;overflow:hidden;background:var(--pbg)}
.prompt .ph{background:var(--acc);color:#fff;font-size:14px;padding:6px 12px}
.prompt pre{margin:0;border:0;border-radius:0;background:var(--pbg);white-space:pre-wrap;word-break:break-all}
.prompt pre code{font-family:"Malgun Gothic",sans-serif;font-size:15px;line-height:1.7}
.copy{position:absolute;top:6px;right:6px;font-size:13px;padding:4px 12px;border-radius:6px;border:1px solid var(--line);
background:var(--card);color:var(--ink);cursor:pointer}.copy:hover{border-color:var(--acc)}.copy.ok{background:#2da44e;color:#fff;border-color:#2da44e}
.prompt .copy{background:var(--acc);color:#fff;border-color:var(--acc);font-weight:700}
.pager{display:flex;gap:12px;justify-content:space-between;margin-top:48px;padding-top:20px;border-top:1px solid var(--line)}
.pager a{flex:1;padding:12px 14px;border:1px solid var(--line);border-radius:10px;text-decoration:none;color:var(--ink);background:var(--card)}
.pager a small{display:block;color:var(--sub)}.pager .next{text-align:right}
select.jump{display:none;width:100%;font-size:16px;padding:8px;margin-bottom:12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
@media (max-width:860px){.doc{display:block;padding-top:16px}.side{display:none}select.jump{display:block}article h1{font-size:23px}
header.top .hide-s{display:none}}
.hero{background:var(--navy);color:#fff;padding:44px 0 36px}
.hero h1{font-size:36px;margin:0 0 10px;line-height:1.25}.hero p{margin:6px 0;color:#d6e2f0;max-width:800px}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.cta a{padding:11px 18px;border-radius:10px;text-decoration:none;font-weight:700}
.cta .main{background:#fff;color:var(--navy)}.cta .sub{border:1px solid #ffffff66;color:#fff}
section{padding:32px 0 6px}section h2{font-size:24px;margin:0 0 6px}section .lead{color:var(--sub);margin:0 0 16px}
.toc{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;list-style:none;padding:0}
.toc a{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--card);text-decoration:none;color:var(--ink)}
.toc a:hover{border-color:var(--acc)}
.toc img,.toc .noimg{width:84px;height:50px;object-fit:cover;object-position:left top;border-radius:6px;border:1px solid var(--line);flex:none;background:var(--code)}
.dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.dl a{display:block;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px;text-decoration:none;color:var(--ink)}
.dl a:hover{border-color:var(--acc)}.dl small{display:block;color:var(--sub)}
footer{padding:40px 0 50px;color:var(--sub);font-size:14px;text-align:center}
"""

SCRIPT = """<script>
document.querySelectorAll('pre code').forEach(function(el){
  var b=document.createElement('button'); b.className='copy'; b.type='button'; b.textContent='복사';
  b.onclick=function(){            // 상자 안 글을 그대로 클립보드에 복사한다
    var t=el.textContent;
    function done(){ b.textContent='복사됨!'; b.classList.add('ok'); setTimeout(function(){ b.textContent='복사'; b.classList.remove('ok'); },1500); }
    if(navigator.clipboard){ navigator.clipboard.writeText(t).then(done,fallback); } else { fallback(); }
    function fallback(){ var a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select();
      try{ document.execCommand('copy'); done(); }catch(e){} document.body.removeChild(a); }
  };
  el.parentNode.appendChild(b);
});
</script>"""
KAKAO = """<script>if(/KAKAOTALK/i.test(navigator.userAgent)){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);}</script>"""


def page(title, body, rel=""):
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="Google AI Studio 로 앱을 만들고 GitHub Pages · Render 로 배포하는 학생용 교안">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:image" content="https://sinaboro.github.io/google-ai-studio-app/images/fig_build_flow.png">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='4' fill='%231a73e8'/%3E%3Cpath d='M8 3l1.4 3.6L13 8l-3.6 1.4L8 13l-1.4-3.6L3 8l3.6-1.4z' fill='%23fff'/%3E%3C/svg%3E">
{KAKAO}<style>{CSS}</style></head><body>
<header class="top"><div class="in"><a class="logo" href="{rel}index.html">{TITLE}</a><span class="sp"></span>
<a class="btn hide-s" href="{rel}guide/ch00.html">교안</a><a class="btn" href="{rel}prompts.html">프롬프트 모음</a>
<a class="btn" href="{rel}{quote(PDF)}" target="_blank">PDF</a></div></header>
{body}
{SCRIPT}
</body></html>"""


def build_chapters(chs):
    for i, ch in enumerate(chs):
        body_html = to_html(ch["md"].replace("](../images/", "](../images/"), ch)
        side = "".join(f'<a href="{c["name"]}.html"{" class=on" if c is ch else ""}>{html.escape(c["title"])}</a>' for c in chs)
        side += '<div class="other"><a href="../index.html">← 첫 화면</a><a href="../prompts.html">프롬프트 모음</a>' \
                f'<a href="../{quote(PDF)}" target="_blank">PDF 교안</a></div>'
        jump = "".join(f'<option value="{c["name"]}.html"{" selected" if c is ch else ""}>{html.escape(c["title"])}</option>' for c in chs)
        prev = chs[i - 1] if i else None
        nxt = chs[i + 1] if i + 1 < len(chs) else None
        pager = '<nav class="pager">'
        pager += f'<a href="{prev["name"]}.html"><small>← 이전</small>{html.escape(prev["title"])}</a>' if prev else "<span></span>"
        pager += (f'<a class="next" href="{nxt["name"]}.html"><small>다음 →</small>{html.escape(nxt["title"])}</a>' if nxt
                  else '<a class="next" href="../prompts.html"><small>다음 →</small>프롬프트 모음</a>')
        pager += "</nav>"
        body = (f'<div class="doc"><nav class="side">{side}</nav><article>'
                f'<select class="jump" onchange="location.href=this.value" aria-label="장 이동">{jump}</select>'
                f'{body_html}{pager}</article></div><footer>{TITLE} 학습 교안 · 강사 김대철 · '
                f'<a href="https://github.com/{REPO}">GitHub</a></footer>')
        (GUIDE / f"{ch['name']}.html").write_text(page(f"{ch['title']} - {TITLE}", body, "../"), encoding="utf-8")


def build_prompts():
    items = "".join(f'<h3 id="h{n}"><a href="guide/{name}.html#p{n}">{html.escape(ch)}</a></h3>{prompt_html(n, text)}'
                    for n, ch, text, name in PROMPTS)
    body = (f'<div class="doc" style="display:block;max-width:900px"><article><h1>프롬프트 모음</h1>'
            f'<p>교안에 나온 프롬프트를 순서대로 모았습니다. 번호는 PDF 교안의 <b>프롬프트 n</b> 과 같습니다. '
            f'<b>[복사]</b> 를 누르고 AI Studio 채팅 칸에 <code>Ctrl</code> + <code>V</code> 로 붙여 넣으세요. '
            f'글자만 모은 파일: <a href="prompts.txt">prompts.txt</a></p>{items}</article></div>')
    (DOCS / "prompts.html").write_text(page(f"프롬프트 모음 - {TITLE}", body), encoding="utf-8")


def build_index(chs):
    toc = "".join(
        f'<li><a href="guide/{c["name"]}.html">'
        + (f'<img src="images/{quote(c["thumb"])}" alt="" loading="lazy">' if c["thumb"] else '<span class="noimg"></span>')
        + f'<span>{html.escape(c["title"])}</span></a></li>' for c in chs)
    demos = "".join(f'<a href="{u}" target="_blank"><b>{html.escape(t)}</b><small>{u} · {s}</small></a>' for t, u, s in DEMOS)
    body = f"""<div class="hero"><div class="wrap"><h1>{TITLE} 학습 교안</h1><p>{INTRO}</p>
<div class="cta"><a class="main" href="guide/ch00.html">교안 시작 →</a><a class="sub" href="prompts.html">프롬프트 모음 (복사용)</a>
<a class="sub" href="{quote(PDF)}" target="_blank">PDF 내려받기</a></div></div></div>
<div class="wrap">
<section><h2>목차</h2><p class="lead">장마다 개념 → 따라 하기(실제 화면 캡처) → 확인 → 확인 문제 순서입니다. 확인 문제 답은 부록 B.</p><ul class="toc">{toc}</ul></section>
<section><h2>실습 결과물</h2><p class="lead">이 교안을 만들며 실제로 만들고 배포한 앱입니다.</p><div class="dl">{demos}</div></section>
<section><h2>내려받기</h2><div class="dl"><a href="{quote(PDF)}" target="_blank"><b>PDF 교안</b><small>인쇄 · 오프라인용</small></a>
<a href="prompts.txt" target="_blank"><b>prompts.txt</b><small>프롬프트 글자만 모은 파일</small></a>
<a href="https://github.com/{REPO}" target="_blank"><b>GitHub 저장소</b><small>원고 · 그림 · 빌드 도구</small></a></div></section>
</div><footer>강사 김대철 · <a href="https://github.com/{REPO}">GitHub</a></footer>"""
    (DOCS / "index.html").write_text(page(f"{TITLE} 학습 교안", body), encoding="utf-8")


if __name__ == "__main__":
    chs = chapters()
    build_chapters(chs)
    build_prompts()
    build_index(chs)
    (DOCS / ".nojekyll").write_text("", encoding="utf-8")
    print(f"웹 교안: {len(chs)}개 장, 프롬프트 {len(PROMPTS)}개")

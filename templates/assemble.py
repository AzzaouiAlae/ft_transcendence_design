# Run: python3 templates/assemble.py product product-form orders   (then: node build.mjs <page>)
# Builds examples/<page>.html from scratchpad/<page>.tpl.html.
# Placeholders: {{TOPTABS}} {{HEADER}} {{FOOTER:<n>}} {{ART}} {{SCRIPT}} (common script + <page>.js.txt)
import re, sys, os

S = os.path.dirname(os.path.abspath(__file__))
E = "/media/aazzaoui/4EB68314B682FC29/ft_transcendence/AI-md-files/how-to-design-with-style/examples"

PAGES = [
    ("index.html", "Foundations"),
    ("home.html", "Home page"),
    ("shop.html", "Shop page"),
    ("profile.html", "Profile and settings"),
    ("auth.html", "Log in and Register"),
    ("errors.html", "Error pages"),
    ("product.html", "Product page"),
    ("product-form.html", "New and edit product"),
    ("orders.html", "Orders"),
    ("checkout.html", "Cart and checkout"),
    ("messages.html", "Messages"),
    ("seller-profile.html", "Seller profile"),
    ("admin.html", "Admin"),
    ("about.html", "About page"),
    ("notifications.html", "Notifications"),
    ("following.html", "Following"),
]

profile = open(f"{E}/profile.html").read()
home = open(f"{E}/home.html").read()
header = re.search(r"( *<!-- 1 Header.*?</header>)", profile, re.S).group(1)
footer = re.search(r"( *<!-- 8 Footer.*?</footer>)", profile, re.S).group(1)
art = "\n".join(re.findall(r" *<symbol id=\"art-.*?</symbol>", home, re.S))


def toptabs(current):
    lines = []
    for href, label in PAGES:
        extra = " data-foundations" if href == "index.html" else ""
        cur = ' aria-current="page"' if href == f"{current}.html" else ""
        lines.append(f'            <a href="{href}"{extra}{cur}>{label}</a>')
    return "\n".join(lines)


for page in sys.argv[1:]:
    t = open(f"{S}/{page}.tpl.html").read()
    js_path = f"{S}/{page}.js.txt"
    page_js = open(js_path).read() if os.path.exists(js_path) else ""
    script = open(f"{S}/common-script.html").read().replace("{{PAGE_SCRIPT}}", page_js)
    t = t.replace("{{TOPTABS}}", toptabs(page))
    t = t.replace("{{HEADER}}", header.replace('data-part="1 Header"', 'data-part="1 Header"'))
    t = re.sub(r"\{\{FOOTER:(\d+)\}\}", lambda m: footer.replace('data-part="8 Footer"', f'data-part="{m.group(1)} Footer"'), t)
    t = t.replace("{{ART}}", art)
    t = t.replace("{{SCRIPT}}", script)
    open(f"{E}/{page}.html", "w").write(t)
    print("wrote", page)

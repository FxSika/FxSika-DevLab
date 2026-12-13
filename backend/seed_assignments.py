from concepts import slug

J = lambda n: slug("js", n)
H = lambda n: slug("html", n)
C = lambda n: slug("css", n)

BASE_JS = [J(n) for n in ["Connecting JavaScript to HTML", "Variables", "let, const and var", "Numbers", "Mathematical operators", "Assignment and reassignment", "Regular functions", "Function declarations", "Function calls", "Updating variables inside functions", "document.getElementById()", "Storing HTML elements in variables", "textContent", "innerText", "onclick", "Updating HTML content", "Counters", "Reset functions", "Updating multiple HTML elements", "Compound assignment operators", "Increment and decrement", "String concatenation", "Strings", "console.log()"]]
BASE_WEB = [H(n) for n in ["HTML document structure", "Elements and tags", "Attributes", "Headings", "Paragraphs", "Div and span", "Buttons", "Classes and IDs", "Connecting CSS and JavaScript files"]] + [C(n) for n in ["CSS syntax", "Class selectors", "ID selectors", "Colors", "Background colors", "Font families", "Font sizes and weights", "Margin", "Padding", "Border", "Border radius", "Flexbox", "Justify-content", "Align-items", "Gap"]]


def page(title, body, fonts="Inter:wght@400;600;800"):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family={fonts}&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="index.css">
</head>
<body>
{body}
    <script src="index.js"></script>
</body>
</html>
"""


def click(s): return {"op": "click", "sel": s}
def num(s, n): return {"op": "number", "sel": s, "equals": n}
def T(id, name, req, steps, fn=None, file="index.js", hidden=False, hint=None, mandatory=True):
    return {"id": id, "name": name, "req": req, "steps": steps, "fn": fn, "file": file, "hidden": hidden, "hint": hint, "mandatory": mandatory}


def A(**kw):
    d = {"version": 1, "source": "seed", "kind": "project", "visual": True, "design_mode": "exact", "type": "complete-missing-code",
         "duration": 30, "prerequisites": [], "assets": [], "series": None, "design": {}, "acceptance": [], "hints": []}
    d.update(kw)
    d.setdefault("allowed_concepts", d["required_concepts"])
    return d


# ---------------- Restaurant Bill Calculator (mandatory flagship) ----------------
RB_HTML_BODY = """    <main class="receipt">
        <header class="receipt-head">
            <p class="eyebrow">Table 12 · Dine in</p>
            <h1>The Copper Grill</h1>
        </header>
        <ul class="menu">
            <li class="item">
                <div><h2>Classic Burger</h2><p>Beef, cheddar, pickles</p></div>
                <span class="price">€12.50</span>
                <button id="burger-btn" onclick="addBurger()">ADD</button>
            </li>
            <li class="item">
                <div><h2>French Fries</h2><p>Sea salt, rosemary</p></div>
                <span class="price">€4.50</span>
                <button id="fries-btn" onclick="addFries()">ADD</button>
            </li>
            <li class="item">
                <div><h2>Soft Drink</h2><p>Cola, lemon or orange</p></div>
                <span class="price">€3.00</span>
                <button id="drink-btn" onclick="addDrink()">ADD</button>
            </li>
        </ul>
        <section class="summary">
            <div><p class="label">Items</p><p id="count-el" class="value">0</p></div>
            <div><p class="label">Total</p><p class="value">€<span id="total-el">0</span></p></div>
        </section>
        <button id="reset-btn" class="reset" onclick="resetOrder()">RESET ORDER</button>
    </main>"""
RB_CSS = """* { box-sizing: border-box; }
body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #1f1b16;
    font-family: 'Inter', sans-serif;
    color: #2b2118;
}
.receipt {
    width: 380px;
    background: #fbf6ee;
    border-radius: 14px;
    padding: 28px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
}
.eyebrow { margin: 0; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #b4682d; }
h1 { margin: 6px 0 20px; font-size: 28px; font-weight: 800; }
.menu { list-style: none; padding: 0; margin: 0; border-top: 2px dashed #e2d5c3; }
.item { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 2px dashed #e2d5c3; }
.item div { flex-grow: 1; }
.item h2 { margin: 0; font-size: 16px; }
.item p { margin: 2px 0 0; font-size: 13px; color: #8a7a66; }
.price { font-weight: 600; }
.item button {
    background: #2b2118; color: #fbf6ee; border: none; border-radius: 8px;
    padding: 9px 14px; font-weight: 600; cursor: pointer;
}
.item button:hover { background: #b4682d; }
.summary { display: flex; justify-content: space-between; margin: 22px 0; }
.label { margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #8a7a66; }
.value { margin: 4px 0 0; font-size: 30px; font-weight: 800; }
.reset {
    width: 100%; padding: 14px; border: 2px solid #2b2118; background: transparent;
    border-radius: 10px; font-weight: 800; letter-spacing: 1px; cursor: pointer;
}
.reset:hover { background: #2b2118; color: #fbf6ee; }
"""
RB_STARTER_JS = """// Restaurant Bill Calculator
// The HTML and CSS are finished. Your job is the JavaScript.

// TODO 1: Grab the two display elements with document.getElementById()
//         Suggested names: totalEl (id "total-el") and countEl (id "count-el")


// TODO 2: Create two variables that start at 0
//         Suggested names: totalPrice and itemCount


// TODO 3: Write addBurger(). It should:
//         - add 12.50 to totalPrice
//         - add 1 to itemCount
//         - show both values on the page (textContent or innerText)
function addBurger() {

}

// TODO 4: Write addFries() (4.50) and addDrink() (3.00) the same way


// TODO 5: Write resetOrder(). Set BOTH variables back to 0 and update the page.
"""
RB_SOLUTION_JS = """let totalEl = document.getElementById("total-el")
let countEl = document.getElementById("count-el")
let totalPrice = 0
let itemCount = 0

function render() {
    totalEl.textContent = totalPrice
    countEl.textContent = itemCount
}

function addBurger() {
    totalPrice += 12.5
    itemCount += 1
    render()
}

function addFries() {
    totalPrice += 4.5
    itemCount += 1
    render()
}

function addDrink() {
    totalPrice += 3
    itemCount += 1
    render()
}

function resetOrder() {
    totalPrice = 0
    itemCount = 0
    render()
}
"""
RB_TESTS = [
    T("t1", "Initial values are zero", "r1", [num("#total-el", 0), num("#count-el", 0)], hint="Both displays should start at 0."),
    T("t2", "Clicking Burger gives €12.50 and 1 item", "r2", [click("#burger-btn"), num("#total-el", 12.5), num("#count-el", 1)], fn="addBurger()"),
    T("t3", "Clicking Fries (fresh) gives €4.50 and 1 item", "r2", [click("#fries-btn"), num("#total-el", 4.5), num("#count-el", 1)], fn="addFries()"),
    T("t4", "Clicking Drink (fresh) gives €3.00 and 1 item", "r2", [click("#drink-btn"), num("#total-el", 3), num("#count-el", 1)], fn="addDrink()"),
    T("t5", "All three products give €20.00 and 3 items", "r3", [click("#burger-btn"), click("#fries-btn"), click("#drink-btn"), num("#total-el", 20), num("#count-el", 3)]),
    T("t6", "Burger three times gives €37.50 and 3 items", "r3", [click("#burger-btn"), click("#burger-btn"), click("#burger-btn"), num("#total-el", 37.5), num("#count-el", 3)], fn="addBurger()"),
    T("t7", "Reset restores both values to zero", "r4", [click("#burger-btn"), click("#drink-btn"), click("#reset-btn"), num("#total-el", 0), num("#count-el", 0)], fn="resetOrder()"),
    T("t8", "Adding after reset keeps working", "r4", [click("#fries-btn"), click("#reset-btn"), click("#drink-btn"), num("#total-el", 3), num("#count-el", 1)], fn="resetOrder()", hidden=True),
]

restaurant = A(
    id="js-restaurant-bill-l1", title="Restaurant Bill Calculator", technology="js", module="Basic DOM manipulation", topic="Counters",
    difficulty=1, duration=25, series="restaurant-bill", type="complete-missing-code",
    description="Make the order panel of The Copper Grill work: every ADD click adds the product price to the total and one item to the counter.",
    objective="Practise variables, arithmetic, regular functions, onclick and updating the DOM with textContent.",
    required_concepts=[J(n) for n in ["Variables", "Mathematical operators", "Regular functions", "onclick", "document.getElementById()", "textContent"]],
    allowed_concepts=BASE_JS,
    instructions="""The HTML and CSS are finished. Open **index.js** and follow the TODO comments.

1. Store `#total-el` and `#count-el` in variables.
2. Create `totalPrice` and `itemCount`, both starting at `0`.
3. Write `addBurger()`, `addFries()` and `addDrink()` – the buttons already call them with `onclick`.
4. Each function adds the product price to the total, adds 1 to the item count and updates **both** displays.
5. Write `resetOrder()` so both values return to `0`.

Prices: Classic Burger €12.50 · French Fries €4.50 · Soft Drink €3.00. Showing `12.5` instead of `12.50` is fine.""",
    requirements=[{"id": "r1", "text": "Item count and total start at zero"}, {"id": "r2", "text": "Each ADD button adds its price and one item"},
                  {"id": "r3", "text": "Multiple clicks accumulate correctly"}, {"id": "r4", "text": "RESET ORDER resets both values and the order keeps working afterwards"}],
    starter_files={"index.html": page("Restaurant Bill Calculator", RB_HTML_BODY), "index.css": RB_CSS, "index.js": RB_STARTER_JS},
    solution_files={"index.html": page("Restaurant Bill Calculator", RB_HTML_BODY), "index.css": RB_CSS, "index.js": RB_SOLUTION_JS},
    tests=RB_TESTS,
    hints=["Think of the total and the counter as two separate pieces of memory that each need updating on every click.",
           "Look at index.js – each add function must change totalPrice AND itemCount, then write them to totalEl and countEl.",
           "Variables declared with let can be reassigned: x = x + 5 or x += 5. textContent replaces what an element shows.",
           "Pseudocode for one product:\n  totalPrice = totalPrice + PRICE\n  itemCount = itemCount + 1\n  totalEl.textContent = totalPrice\n  countEl.textContent = itemCount"],
    acceptance=["All 8 automated tests pass", "Page still matches the reference layout"],
    design={"palette": ["#1f1b16", "#fbf6ee", "#2b2118", "#b4682d", "#8a7a66", "#e2d5c3"], "fonts": "Inter 400/600/800",
            "spacing": "Card 380px wide, 28px padding, 14px row padding, dashed 2px dividers",
            "components": "Receipt card, product rows with ADD button, summary with Items and Total, full-width RESET ORDER",
            "interactions": "ADD buttons turn copper on hover; RESET inverts on hover"},
)

# ---------------- Gym Entry Counter ----------------
GYM_BODY = """    <div class="panel">
        <h1>Gym Entry Counter</h1>
        <p class="sub">Members inside right now</p>
        <p id="count-el" class="count">0</p>
        <div class="row">
            <button id="enter-btn" onclick="enter()">+ ENTER</button>
            <button id="leave-btn" onclick="leave()">− LEAVE</button>
        </div>
        <button id="save-btn" class="save" onclick="save()">SAVE HOUR</button>
        <p id="log-el" class="log">Saved: </p>
    </div>"""
GYM_CSS = """body { margin: 0; min-height: 100vh; display: flex; justify-content: center; align-items: center; background: #0e1726; font-family: 'Inter', sans-serif; color: #e7eef8; }
.panel { text-align: center; padding: 32px 40px; border: 1px solid #253552; border-radius: 12px; background: #13203a; }
h1 { margin: 0; font-size: 24px; }
.sub { color: #8aa0c2; margin: 6px 0 0; }
.count { font-size: 72px; font-weight: 800; margin: 12px 0; color: #5eead4; }
.row { display: flex; gap: 12px; justify-content: center; }
button { padding: 12px 20px; border: none; border-radius: 8px; background: #5eead4; color: #0e1726; font-weight: 800; cursor: pointer; }
.save { margin-top: 12px; width: 100%; background: #f59e0b; }
.log { color: #8aa0c2; font-size: 14px; }
"""
gym = A(
    id="js-gym-counter-l1", title="Gym Entry Counter", technology="js", module="Basic DOM manipulation", topic="Counters", difficulty=1, duration=20,
    description="Count members entering and leaving, then save the current number into a log line – an original twist on the counter apps you already built.",
    objective="Increment, decrement and string concatenation to build a log.",
    required_concepts=[J(n) for n in ["Increment and decrement", "String concatenation", "Regular functions", "onclick", "textContent"]], allowed_concepts=BASE_JS,
    instructions="Complete index.js:\n\n1. `enter()` adds 1 to `count` and shows it in `#count-el`.\n2. `leave()` subtracts 1.\n3. `save()` appends the current count followed by ` - ` to `#log-el` (e.g. `Saved: 4 - 7 - `) and resets the count to 0.",
    requirements=[{"id": "r1", "text": "ENTER increases the count"}, {"id": "r2", "text": "LEAVE decreases the count"}, {"id": "r3", "text": "SAVE appends to the log and resets the count"}],
    starter_files={"index.html": page("Gym Entry Counter", GYM_BODY), "index.css": GYM_CSS,
                   "index.js": "let countEl = document.getElementById(\"count-el\")\nlet logEl = document.getElementById(\"log-el\")\nlet count = 0\n\nfunction enter() {\n    // TODO\n}\n\nfunction leave() {\n    // TODO\n}\n\nfunction save() {\n    // TODO: add count + \" - \" to logEl, then reset count\n}\n"},
    solution_files={"index.html": page("Gym Entry Counter", GYM_BODY), "index.css": GYM_CSS,
                    "index.js": "let countEl = document.getElementById(\"count-el\")\nlet logEl = document.getElementById(\"log-el\")\nlet count = 0\n\nfunction enter() {\n    count += 1\n    countEl.textContent = count\n}\n\nfunction leave() {\n    count -= 1\n    countEl.textContent = count\n}\n\nfunction save() {\n    logEl.textContent += count + \" - \"\n    count = 0\n    countEl.textContent = count\n}\n"},
    tests=[T("t1", "ENTER twice shows 2", "r1", [click("#enter-btn"), click("#enter-btn"), num("#count-el", 2)], fn="enter()"),
           T("t2", "ENTER 3x then LEAVE shows 2", "r2", [click("#enter-btn"), click("#enter-btn"), click("#enter-btn"), click("#leave-btn"), num("#count-el", 2)], fn="leave()"),
           T("t3", "SAVE logs the count", "r3", [click("#enter-btn"), click("#enter-btn"), click("#save-btn"), {"op": "text", "sel": "#log-el", "contains": "2 - "}], fn="save()"),
           T("t4", "SAVE resets the count", "r3", [click("#enter-btn"), click("#save-btn"), num("#count-el", 0)], fn="save()"),
           T("t5", "Two saves are both logged", "r3", [click("#enter-btn"), click("#save-btn"), click("#enter-btn"), click("#enter-btn"), click("#enter-btn"), click("#save-btn"), {"op": "text", "sel": "#log-el", "contains": "1 - 3 - "}], hidden=True)],
    hints=["Every button changes one variable and then the page must be told about it.", "All work happens in index.js: enter(), leave(), save().",
           "count -= 1 subtracts one. Adding text to existing text: el.textContent += \"more\".", "save():\n  logEl.textContent += count + \" - \"\n  count = 0\n  update countEl"],
    design={"palette": ["#0e1726", "#13203a", "#5eead4", "#f59e0b", "#8aa0c2"], "fonts": "Inter 400/800"},
)

# ---------------- Basketball Scoreboard (beginner of series) ----------------
SB_BODY = """    <div class="board">
        <div class="team">
            <h2>HOME</h2>
            <p id="home-score" class="score">0</p>
            <div class="btns">
                <button id="home-1" onclick="homeOne()">+1</button>
                <button id="home-2" onclick="homeTwo()">+2</button>
                <button id="home-3" onclick="homeThree()">+3</button>
            </div>
        </div>
        <div class="team">
            <h2>GUEST</h2>
            <p id="guest-score" class="score">0</p>
            <div class="btns">
                <button id="guest-1">+1</button>
                <button id="guest-2">+2</button>
                <button id="guest-3">+3</button>
            </div>
        </div>
    </div>
    <button id="new-game" class="new">NEW GAME</button>"""
SB_CSS = """body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 24px; background: #1b244a; font-family: 'Cursed Timer ULIL', 'Inter', sans-serif; color: #eee; }
.board { display: flex; gap: 40px; }
.team { text-align: center; }
h2 { font-size: 32px; margin: 0 0 12px; letter-spacing: 2px; }
.score { width: 155px; padding: 16px 0; margin: 0 0 16px; background: #080001; color: #f94f6d; font-size: 72px; border-radius: 6px; font-family: monospace; }
.btns { display: flex; justify-content: center; gap: 10px; }
button { width: 45px; height: 45px; border: 2px solid #9aabd8; background: transparent; color: #9aabd8; border-radius: 5px; font-size: 16px; cursor: pointer; }
.new { width: auto; padding: 0 24px; }
"""
SB_SOL = """let homeEl = document.getElementById("home-score")
let guestEl = document.getElementById("guest-score")
let home = 0
let guest = 0

function homeOne() { home += 1; homeEl.textContent = home }
function homeTwo() { home += 2; homeEl.textContent = home }
function homeThree() { home += 3; homeEl.textContent = home }
function guestOne() { guest += 1; guestEl.textContent = guest }
function guestTwo() { guest += 2; guestEl.textContent = guest }
function guestThree() { guest += 3; guestEl.textContent = guest }

function newGame() {
    home = 0
    guest = 0
    homeEl.textContent = home
    guestEl.textContent = guest
}
"""
SB_SOL_BODY = SB_BODY.replace('id="guest-1">', 'id="guest-1" onclick="guestOne()">').replace('id="guest-2">', 'id="guest-2" onclick="guestTwo()">').replace('id="guest-3">', 'id="guest-3" onclick="guestThree()">').replace('class="new">', 'class="new" onclick="newGame()">')
scoreboard = A(
    id="js-scoreboard-l2", title="Basketball Scoreboard", technology="combined", module="Basic DOM manipulation", topic="Updating multiple HTML elements",
    difficulty=2, duration=35, series="basketball", type="add-missing-functionality",
    description="Half of this scoreboard works on paper only. Wire up the remaining buttons in HTML and write all JavaScript.",
    objective="Connect onclick in HTML to your own functions and keep two scores independent.",
    required_concepts=[J(n) for n in ["onclick", "Regular functions", "Compound assignment operators", "Updating multiple HTML elements", "Reset functions"]], allowed_concepts=BASE_JS + BASE_WEB,
    instructions="The HOME buttons already call `homeOne()`, `homeTwo()`, `homeThree()`. Add `onclick` attributes to the GUEST and NEW GAME buttons in index.html and write every function in index.js. NEW GAME resets both scores.",
    requirements=[{"id": "r1", "text": "Home buttons add 1, 2 and 3 points"}, {"id": "r2", "text": "Guest buttons add 1, 2 and 3 points"}, {"id": "r3", "text": "Scores are independent"}, {"id": "r4", "text": "NEW GAME resets both scores"}],
    starter_files={"index.html": page("Basketball Scoreboard", SB_BODY), "index.css": SB_CSS, "index.js": "// Write your JavaScript here\n"},
    solution_files={"index.html": page("Basketball Scoreboard", SB_SOL_BODY), "index.css": SB_CSS, "index.js": SB_SOL},
    tests=[T("t1", "Home +1 +2 +3 gives 6", "r1", [click("#home-1"), click("#home-2"), click("#home-3"), num("#home-score", 6)]),
           T("t2", "Guest +3 +3 gives 6", "r2", [click("#guest-3"), click("#guest-3"), num("#guest-score", 6)], file="index.html"),
           T("t3", "Guest +1 +2 gives 3", "r2", [click("#guest-1"), click("#guest-2"), num("#guest-score", 3)], file="index.html", hidden=True),
           T("t4", "Home clicks do not change guest", "r3", [click("#home-3"), num("#guest-score", 0), num("#home-score", 3)]),
           T("t5", "NEW GAME resets both", "r4", [click("#home-2"), click("#guest-1"), click("#new-game"), num("#home-score", 0), num("#guest-score", 0)], fn="newGame()")],
    hints=["Each team needs its own memory and its own display.", "Check index.html: the guest and new-game buttons have no onclick yet.",
           "onclick=\"guestOne()\" calls the function guestOne when clicked. Functions with += update numbers.", "function guestTwo() {\n  guest += 2\n  guestEl.textContent = guest\n}"],
    design={"palette": ["#1b244a", "#080001", "#f94f6d", "#9aabd8"], "fonts": "monospace digits"},
)

# ---------------- Water Intake ----------------
WI_BODY = """    <section class="card">
        <h1>Hydration</h1>
        <p class="goal">Daily goal: 2000 ml</p>
        <div class="stats">
            <div><span id="ml-el" class="big">0</span><span class="unit"> ml</span></div>
            <div><span id="glass-el" class="big">0</span><span class="unit"> glasses</span></div>
        </div>
        <div class="actions">
            <button id="glass-btn" onclick="addGlass()">+ Glass 250 ml</button>
            <button id="bottle-btn" onclick="addBottle()">+ Bottle 500 ml</button>
        </div>
        <button id="reset-btn" class="ghost" onclick="resetDay()">Reset day</button>
    </section>"""
WI_CSS = """body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #e8f4fb; font-family: 'Inter', sans-serif; color: #0b3954; }
.card { background: white; padding: 32px; border-radius: 16px; width: 340px; box-shadow: 0 10px 30px rgba(11, 57, 84, .12); }
h1 { margin: 0; } .goal { color: #5b7f95; margin-top: 4px; }
.stats { display: flex; justify-content: space-between; margin: 20px 0; }
.big { font-size: 40px; font-weight: 800; color: #087e8b; } .unit { color: #5b7f95; }
.actions { display: flex; gap: 10px; }
button { flex-grow: 1; padding: 12px; border: none; border-radius: 10px; background: #087e8b; color: white; font-weight: 600; cursor: pointer; }
.ghost { margin-top: 10px; width: 100%; background: transparent; color: #087e8b; border: 2px solid #087e8b; }
"""
water = A(
    id="js-water-intake-l1", title="Water Intake Tracker", technology="js", module="Basic functions", topic="Multiple functions", difficulty=1, duration=20,
    description="Track millilitres and glasses. A bottle counts as two glasses.",
    objective="Update two related variables from several functions.",
    required_concepts=[J(n) for n in ["Multiple functions", "Compound assignment operators", "textContent"]], allowed_concepts=BASE_JS,
    instructions="In index.js:\n- `addGlass()` adds 250 ml and 1 glass.\n- `addBottle()` adds 500 ml and 2 glasses.\n- `resetDay()` sets both back to 0.\nUpdate `#ml-el` and `#glass-el` every time.",
    requirements=[{"id": "r1", "text": "Glass adds 250 ml and 1 glass"}, {"id": "r2", "text": "Bottle adds 500 ml and 2 glasses"}, {"id": "r3", "text": "Reset sets everything to 0"}],
    starter_files={"index.html": page("Water Intake Tracker", WI_BODY), "index.css": WI_CSS, "index.js": "// TODO: store #ml-el and #glass-el in variables\n// TODO: create ml and glasses variables\n\nfunction addGlass() {\n\n}\n\nfunction addBottle() {\n\n}\n\nfunction resetDay() {\n\n}\n"},
    solution_files={"index.html": page("Water Intake Tracker", WI_BODY), "index.css": WI_CSS, "index.js": "const mlEl = document.getElementById(\"ml-el\")\nconst glassEl = document.getElementById(\"glass-el\")\nlet ml = 0\nlet glasses = 0\n\nfunction show() {\n    mlEl.textContent = ml\n    glassEl.textContent = glasses\n}\n\nfunction addGlass() {\n    ml += 250\n    glasses += 1\n    show()\n}\n\nfunction addBottle() {\n    ml += 500\n    glasses += 2\n    show()\n}\n\nfunction resetDay() {\n    ml = 0\n    glasses = 0\n    show()\n}\n"},
    tests=[T("t1", "One glass: 250 ml, 1 glass", "r1", [click("#glass-btn"), num("#ml-el", 250), num("#glass-el", 1)], fn="addGlass()"),
           T("t2", "One bottle: 500 ml, 2 glasses", "r2", [click("#bottle-btn"), num("#ml-el", 500), num("#glass-el", 2)], fn="addBottle()"),
           T("t3", "Glass + bottle + glass: 1000 ml, 4 glasses", "r2", [click("#glass-btn"), click("#bottle-btn"), click("#glass-btn"), num("#ml-el", 1000), num("#glass-el", 4)], hidden=True),
           T("t4", "Reset sets both to 0", "r3", [click("#bottle-btn"), click("#reset-btn"), num("#ml-el", 0), num("#glass-el", 0)], fn="resetDay()")],
    hints=["Two numbers change together on every click.", "index.js – addBottle() changes glasses by 2, not 1.", "+= adds to the existing value.", "ml += 500\nglasses += 2\nthen update both elements"],
    design={"palette": ["#e8f4fb", "#087e8b", "#0b3954", "#5b7f95"]},
)

# ---------------- Debug: Ticket Counter ----------------
TK_BODY = """    <div class="box">
        <h1>Cinema tickets</h1>
        <p>Tickets: <span id="tickets-el">0</span></p>
        <p>Revenue: €<span id="revenue-el">0</span></p>
        <button id="sell-btn" onclick="sellTicket()">Sell ticket (€9)</button>
        <button id="clear-btn" onclick="clearSales()">Clear</button>
    </div>"""
TK_CSS = """body { font-family: 'Inter', sans-serif; background: #111; color: #f5f5f5; display: flex; justify-content: center; padding-top: 60px; }
.box { background: #1d1d1d; padding: 24px 32px; border-radius: 10px; border: 1px solid #333; }
button { padding: 10px 16px; margin-right: 8px; border: none; border-radius: 6px; background: #e11d48; color: white; font-weight: 600; cursor: pointer; }
"""
TK_BROKEN = """let ticketsEl = document.getElementById("tickets")
let revenueEl = document.getElementById("revenue-el")
let tickets = 0
let revenue = 0

function sellTicket() {
    tickets + 1
    revenue = revenue + "9"
    ticketsEl.textContent = tickets
    revenueEl.textContent = revenue
}

function clearSale() {
    tickets = 0
    revenue = 0
    ticketsEl.textContent = tickets
    revenueEl.textContent = revenue
}
"""
TK_FIX = TK_BROKEN.replace('"tickets")', '"tickets-el")').replace("    tickets + 1", "    tickets += 1").replace('revenue + "9"', "revenue + 9").replace("function clearSale()", "function clearSales()")
debug_tickets = A(
    id="js-debug-tickets-l1", title="Fix the Cinema Ticket Counter", technology="js", module="Passenger counter fundamentals", topic="Basic syntax errors",
    difficulty=1, duration=15, type="fix-broken-code", visual=False, design_mode="none",
    description="A colleague wrote this ticket counter but it has four bugs. Find and fix them all.",
    objective="Read errors in the console and spot wrong IDs, missing assignments, string concatenation bugs and misnamed functions.",
    required_concepts=[J(n) for n in ["Basic syntax errors", "String concatenation", "document.getElementById()", "Assignment and reassignment"]], allowed_concepts=BASE_JS,
    instructions="Only edit **index.js**. Use the Console tab: errors there are clues. There are exactly 4 bugs.",
    requirements=[{"id": "r1", "text": "Selling a ticket increases tickets by 1"}, {"id": "r2", "text": "Revenue is a number that grows by 9"}, {"id": "r3", "text": "Clear resets both values"}],
    starter_files={"index.html": page("Ticket Counter", TK_BODY), "index.css": TK_CSS, "index.js": TK_BROKEN},
    solution_files={"index.html": page("Ticket Counter", TK_BODY), "index.css": TK_CSS, "index.js": TK_FIX},
    tests=[T("t1", "One sale shows 1 ticket", "r1", [click("#sell-btn"), num("#tickets-el", 1)], fn="sellTicket()"),
           T("t2", "Two sales give €18 revenue", "r2", [click("#sell-btn"), click("#sell-btn"), num("#revenue-el", 18)], fn="sellTicket()"),
           T("t3", "Clear resets both", "r3", [click("#sell-btn"), click("#clear-btn"), num("#tickets-el", 0), num("#revenue-el", 0)], fn="clearSales()"),
           T("t4", "No runtime errors on load and click", "r1", [click("#sell-btn"), {"op": "noErrors"}])],
    hints=["Click the buttons and watch the Console – read the error message carefully.", "All bugs are in index.js: one ID, two lines in sellTicket(), one function name.",
           "\"9\" in quotes is a string; adding a string to a number glues text together. An expression like tickets + 1 alone does not store anything.", "Compare: getElementById(\"tickets\") vs the id in index.html; onclick calls clearSales()."],
)

# ---------------- Console greeting ----------------
greeting = A(
    id="js-console-greeting-l1", title="Console Welcome Message", technology="js", module="Passenger counter fundamentals", topic="String concatenation",
    difficulty=1, duration=10, kind="micro", visual=False, design_mode="none", type="write-function",
    description="Build a welcome message from variables and log it, then render it on the page.",
    objective="String concatenation, console.log and functions.",
    required_concepts=[J(n) for n in ["Strings", "String concatenation", "console.log()", "Regular functions"]], allowed_concepts=BASE_JS,
    instructions="1. Create `name` = `\"Sika\"` and `greeting` = `\"Welcome back, \"`.\n2. Write `welcome()` that logs `greeting + name + \"!\"` to the console **and** shows the same text in `#welcome-el`.\n3. Call `welcome()` once at the bottom of the file.\n\nExpected console output: `Welcome back, Sika!`",
    requirements=[{"id": "r1", "text": "Console shows 'Welcome back, Sika!'"}, {"id": "r2", "text": "Page shows the same message"}, {"id": "r3", "text": "welcome() exists and can be called again"}],
    starter_files={"index.html": page("Welcome", '    <h1 id="welcome-el">...</h1>'), "index.css": "body { font-family: 'Inter', sans-serif; padding: 40px; background: #0f172a; color: #e2e8f0; }\n", "index.js": "// Your code here\n"},
    solution_files={"index.html": page("Welcome", '    <h1 id="welcome-el">...</h1>'), "index.css": "body { font-family: 'Inter', sans-serif; padding: 40px; background: #0f172a; color: #e2e8f0; }\n", "index.js": "let name = \"Sika\"\nlet greeting = \"Welcome back, \"\nlet welcomeEl = document.getElementById(\"welcome-el\")\n\nfunction welcome() {\n    console.log(greeting + name + \"!\")\n    welcomeEl.textContent = greeting + name + \"!\"\n}\n\nwelcome()\n"},
    tests=[T("t1", "Console contains the greeting", "r1", [{"op": "console", "contains": "Welcome back, Sika!"}]),
           T("t2", "Page shows the greeting", "r2", [{"op": "text", "sel": "#welcome-el", "equals": "Welcome back, Sika!"}]),
           T("t3", "welcome is a callable function", "r3", [{"op": "call", "fn": "welcome", "args": []}], fn="welcome()")],
    hints=["Join pieces of text together with +.", "index.js: two variables, one function, one call.", "console.log(a + b) prints joined strings.", "function welcome() {\n  console.log(greeting + name + \"!\")\n}\nwelcome()"],
)

# ---------------- Business card (HTML) ----------------
AVATAR = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#c7d2fe"/><circle cx="60" cy="46" r="22" fill="#4338ca"/><rect x="24" y="76" width="72" height="44" rx="22" fill="#4338ca"/></svg>"""
BC_BODY_SOL = """    <article class="card">
        <img src="assets/avatar.svg" alt="Portrait of Sika" class="avatar">
        <h1>Sika Mensah</h1>
        <p class="role">Frontend Developer</p>
        <p class="bio">I build fast, accessible websites with HTML, CSS and JavaScript.</p>
        <a href="mailto:hello@fxsika.dev" class="btn">Email me</a>
    </article>"""
BC_CSS_SOL = """body { margin: 0; min-height: 100vh; display: flex; justify-content: center; align-items: center; background: #eef2ff; font-family: 'Inter', sans-serif; }
.card { width: 300px; padding: 32px; text-align: center; background: white; border-radius: 16px; border: 1px solid #c7d2fe; }
.avatar { width: 110px; height: 110px; border-radius: 50%; }
h1 { margin: 16px 0 4px; font-size: 24px; color: #1e1b4b; }
.role { margin: 0; color: #4338ca; font-weight: 600; }
.bio { color: #475569; line-height: 1.5; }
.btn { display: inline-block; padding: 10px 22px; border-radius: 999px; background: #4338ca; color: white; text-decoration: none; font-weight: 600; }
"""
business_card = A(
    id="html-business-card-l1", title="Personal Business Card", technology="html", module="Links and media", topic="Images",
    difficulty=1, duration=20, type="recreate-design",
    description="Write the HTML for a digital business card. The CSS is already done and expects specific classes.",
    objective="Headings, paragraphs, images with alt text, links and classes.",
    required_concepts=[H(n) for n in ["Headings", "Paragraphs", "Images", "Alternative text", "Links", "Classes and IDs"]], allowed_concepts=BASE_WEB + [H("Images"), H("Alternative text"), H("Links")],
    instructions="index.css is finished. Inside `<body>` of index.html create:\n- `<article class=\"card\">` containing\n- `<img>` using `assets/avatar.svg` with class `avatar` and a meaningful `alt`\n- `<h1>` with your name\n- `<p class=\"role\">` with a job title\n- `<p class=\"bio\">` with one sentence\n- `<a class=\"btn\">` with a `mailto:` link",
    requirements=[{"id": "r1", "text": "Card article with heading and two paragraphs"}, {"id": "r2", "text": "Avatar image with alt text and relative path"}, {"id": "r3", "text": "Email link button"}],
    starter_files={"index.html": page("Business Card", "    <!-- Build your card here -->").replace('    <script src="index.js"></script>\n', ""), "index.css": BC_CSS_SOL, "assets/avatar.svg": AVATAR},
    solution_files={"index.html": page("Business Card", BC_BODY_SOL).replace('    <script src="index.js"></script>\n', ""), "index.css": BC_CSS_SOL, "assets/avatar.svg": AVATAR},
    tests=[T("t1", "article.card exists", "r1", [{"op": "exists", "sel": "article.card"}], file="index.html"),
           T("t2", "Card has one h1 with text", "r1", [{"op": "exists", "sel": ".card h1", "count": 1}, {"op": "text", "sel": ".card h1", "notEmpty": True}], file="index.html"),
           T("t3", "Role and bio paragraphs", "r1", [{"op": "exists", "sel": ".card p.role"}, {"op": "exists", "sel": ".card p.bio"}], file="index.html"),
           T("t4", "Avatar uses assets/avatar.svg", "r2", [{"op": "attr", "sel": ".card img.avatar", "name": "src", "contains": "avatar.svg"}, {"op": "loaded", "sel": ".card img.avatar"}], file="index.html"),
           T("t5", "Avatar has meaningful alt text", "r2", [{"op": "attr", "sel": ".card img", "name": "alt", "minLength": 4}], file="index.html"),
           T("t6", "Email link uses mailto:", "r3", [{"op": "attr", "sel": ".card a.btn", "name": "href", "startsWith": "mailto:"}], file="index.html")],
    hints=["Think in boxes: one card box that contains everything else.", "Only index.html needs work – CSS targets .card, .avatar, .role, .bio, .btn.",
           "img needs src and alt; a needs href. class=\"...\" connects an element to CSS.", "<article class=\"card\">\n  <img src=\"assets/avatar.svg\" alt=\"...\" class=\"avatar\">\n  <h1>...</h1>\n  ...\n</article>"],
    design={"palette": ["#eef2ff", "#4338ca", "#1e1b4b", "#475569", "#c7d2fe"], "fonts": "Inter 400/600/800", "spacing": "Card 300px, padding 32px, avatar 110px circle"},
)

# ---------------- Product card (CSS flexbox) ----------------
PC_BODY = """    <div class="product">
        <div class="image"><span>☕</span></div>
        <div class="info">
            <p class="category">Coffee beans</p>
            <h1 class="name">Ethiopia Yirgacheffe</h1>
            <p class="desc">Floral, bright and tea-like with notes of jasmine and lemon.</p>
            <div class="buy">
                <span class="price">€14.90</span>
                <button class="cta">Add to cart</button>
            </div>
        </div>
    </div>"""
PC_CSS_START = """body {
    margin: 0;
    min-height: 100vh;
    background: #f3ede4;
    font-family: 'Inter', sans-serif;
    /* TODO 1: center .product horizontally and vertically with flexbox */
}

.product {
    width: 600px;
    background: white;
    border-radius: 12px;
    overflow: hidden;
    /* TODO 2: place .image and .info side by side */
}

.image {
    width: 45%;
    background: #3d2b1f;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 72px;
}

.info { padding: 28px; width: 55%; }
.category { margin: 0; text-transform: uppercase; letter-spacing: 3px; font-size: 12px; color: #9c6b3e; }
.name { margin: 8px 0; font-size: 28px; color: #2a1d14; }
.desc { color: #6b5a4c; line-height: 1.5; }

.buy {
    /* TODO 3: price on the left, button on the right, vertically centered */
}

.price { font-size: 28px; font-weight: 800; color: #3d2b1f; }

.cta {
    padding: 12px 20px;
    border: none;
    border-radius: 8px;
    background: #3d2b1f;
    color: white;
    font-weight: 600;
    cursor: pointer;
}

/* TODO 4: give .cta a different background on :hover */
"""
PC_CSS_SOL = PC_CSS_START.replace("    /* TODO 1: center .product horizontally and vertically with flexbox */", "    display: flex;\n    justify-content: center;\n    align-items: center;") \
    .replace("    /* TODO 2: place .image and .info side by side */", "    display: flex;") \
    .replace("    /* TODO 3: price on the left, button on the right, vertically centered */", "    display: flex;\n    justify-content: space-between;\n    align-items: center;") \
    .replace("/* TODO 4: give .cta a different background on :hover */", ".cta:hover { background: #9c6b3e; }")
product_card = A(
    id="css-product-card-l2", title="Coffee Product Card", technology="css", module="Flexbox", topic="Justify-content", difficulty=2, duration=25, type="recreate-design",
    description="Finish the layout of a product card using Flexbox. The HTML is complete.",
    objective="Use display:flex, justify-content and align-items for real layouts and add a hover state.",
    required_concepts=[C(n) for n in ["Flexbox", "Justify-content", "Align-items"]], allowed_concepts=BASE_WEB + [C("Hover")],
    instructions="Only edit index.css – follow the four TODO comments. Compare your preview with the reference on the right.",
    requirements=[{"id": "r1", "text": "Card centered in the page with flexbox"}, {"id": "r2", "text": "Image and info side by side"}, {"id": "r3", "text": "Price left, button right, vertically centered"}, {"id": "r4", "text": "Button has a hover style"}],
    starter_files={"index.html": page("Product Card", PC_BODY).replace('    <script src="index.js"></script>\n', ""), "index.css": PC_CSS_START},
    solution_files={"index.html": page("Product Card", PC_BODY).replace('    <script src="index.js"></script>\n', ""), "index.css": PC_CSS_SOL},
    tests=[T("t1", "body uses flex centering", "r1", [{"op": "style", "sel": "body", "prop": "display", "equals": "flex"}, {"op": "centered", "sel": ".product", "axis": "x", "tol": 6}], file="index.css"),
           T("t2", "Image and info share a row", "r2", [{"op": "sameRow", "sel": ".product > div"}], file="index.css"),
           T("t3", "Price left of button and spread apart", "r3", [{"op": "leftOf", "a": ".price", "b": ".cta", "minGap": 40}, {"op": "style", "sel": ".buy", "prop": "align-items", "equals": "center"}], file="index.css"),
           T("t4", "Hover rule for .cta", "r4", [{"op": "rule", "selector": ".cta:hover", "prop": "background"}], file="index.css")],
    hints=["A flex container controls how its direct children are placed.", "index.css – body, .product and .buy each need to become flex containers.",
           "justify-content works on the main (horizontal) axis, align-items on the cross axis.", ".buy {\n  display: flex;\n  justify-content: space-between;\n  ...\n}"],
    design={"palette": ["#f3ede4", "#3d2b1f", "#9c6b3e", "#2a1d14", "#6b5a4c"], "fonts": "Inter 400/600/800", "spacing": "Card 600px, info padding 28px",
            "interactions": "Add to cart button turns caramel #9c6b3e on hover"},
)

# ---------------- Pricing table (L3 combined html/css) ----------------
PT_SOL_HTML = """    <main class="pricing">
        <h1>Simple pricing</h1>
        <div class="plans">
            <section class="plan"><h2>Starter</h2><p class="amount">€0</p><ul><li>1 project</li><li>Community support</li></ul><a href="#" class="choose">Choose</a></section>
            <section class="plan featured"><h2>Pro</h2><p class="amount">€12</p><ul><li>Unlimited projects</li><li>Priority support</li></ul><a href="#" class="choose">Choose</a></section>
            <section class="plan"><h2>Team</h2><p class="amount">€39</p><ul><li>5 seats</li><li>Shared library</li></ul><a href="#" class="choose">Choose</a></section>
        </div>
    </main>"""
PT_SOL_CSS = """body { margin: 0; background: #0b1020; color: #e5e7eb; font-family: 'Inter', sans-serif; }
.pricing { max-width: 960px; margin: 0 auto; padding: 60px 20px; text-align: center; }
.plans { display: flex; gap: 24px; justify-content: center; }
.plan { flex: 1; padding: 28px; border: 1px solid #24304f; border-radius: 12px; background: #111831; }
.featured { border-color: #818cf8; background: #161f45; }
.amount { font-size: 40px; font-weight: 800; margin: 8px 0; }
ul { list-style: none; padding: 0; color: #9ca3af; line-height: 2; }
.choose { display: block; padding: 12px; border-radius: 8px; background: #818cf8; color: #0b1020; text-decoration: none; font-weight: 700; }
"""
pricing = A(
    id="css-pricing-table-l3", title="Three-Plan Pricing Table", technology="combined", module="Flexbox", topic="Gap", difficulty=3, duration=45, type="recreate-design",
    description="Recreate a three-column pricing section from the visual reference. You get minimal starter code.",
    objective="Plan HTML structure yourself and lay out equal columns with flexbox and gap.",
    required_concepts=[C(n) for n in ["Flexbox", "Gap"]] + [H("Lists"), H("Links")], allowed_concepts=BASE_WEB + [H("Lists"), H("Links"), C("Width and height")],
    instructions="Build the pricing section shown in the reference. Use three `<section class=\"plan\">` elements inside a `.plans` container. The middle plan has the extra class `featured`. Each plan has an `<h2>`, a `.amount` paragraph, a `<ul>` with features and an `<a class=\"choose\">`.",
    requirements=[{"id": "r1", "text": "Three plans with name, price, features and a link"}, {"id": "r2", "text": "Plans displayed in one row with a gap"}, {"id": "r3", "text": "Middle plan is visually featured"}],
    starter_files={"index.html": page("Pricing", "    <!-- Build the pricing section -->").replace('    <script src="index.js"></script>\n', ""), "index.css": "/* Your styles */\n"},
    solution_files={"index.html": page("Pricing", PT_SOL_HTML).replace('    <script src="index.js"></script>\n', ""), "index.css": PT_SOL_CSS},
    tests=[T("t1", "Three .plan elements", "r1", [{"op": "exists", "sel": ".plans .plan", "count": 3}], file="index.html"),
           T("t2", "Each plan has h2, .amount, li and a.choose", "r1", [{"op": "exists", "sel": ".plan h2", "count": 3}, {"op": "exists", "sel": ".plan .amount", "count": 3}, {"op": "exists", "sel": ".plan li", "min": 3}, {"op": "exists", "sel": ".plan a.choose", "count": 3}], file="index.html"),
           T("t3", "Plans sit in one row (desktop)", "r2", [{"op": "sameRow", "sel": ".plans > .plan"}], file="index.css", hint="width 1280px"),
           T("t4", "Plans have a gap between them", "r2", [{"op": "style", "sel": ".plans", "prop": "column-gap", "min": 8}], file="index.css"),
           T("t5", "Featured plan looks different", "r3", [{"op": "exists", "sel": ".plan.featured", "count": 1}, {"op": "differs", "a": ".plan.featured", "b": ".plan:not(.featured)", "props": ["background-color", "border-top-color"]}], file="index.css")],
    hints=["Sketch the boxes first: page → row container → three columns.", "Structure in index.html, layout in index.css on .plans.", "gap only works on flex/grid containers. flex: 1 makes children share width.", ".plans { display: flex; gap: 24px; }"],
    design={"palette": ["#0b1020", "#111831", "#161f45", "#818cf8", "#24304f", "#9ca3af"], "fonts": "Inter 400/700/800", "spacing": "max-width 960px; 24px gap; 28px card padding"},
)

# ---------------- Coffee order (L3 JS) ----------------
CO_SOL_BODY = """    <main class="kiosk">
        <h1>Brew Bar</h1>
        <div class="drinks">
            <button id="espresso-btn" onclick="addEspresso()">Espresso<br><small>€2.20</small></button>
            <button id="latte-btn" onclick="addLatte()">Latte<br><small>€3.40</small></button>
            <button id="cookie-btn" onclick="addCookie()">Cookie<br><small>€1.80</small></button>
        </div>
        <p>Order: <span id="order-el">-</span></p>
        <p class="total">Total €<span id="total-el">0</span></p>
        <button id="clear-btn" onclick="clearOrder()">Clear</button>
    </main>"""
CO_CSS = """body { font-family: 'Inter', sans-serif; background: #fff7ed; color: #431407; display: flex; justify-content: center; padding-top: 50px; }
.kiosk { width: 420px; } .drinks { display: flex; gap: 10px; }
.drinks button { flex: 1; padding: 16px; border: 2px solid #431407; background: white; border-radius: 12px; font-weight: 700; cursor: pointer; }
.total { font-size: 28px; font-weight: 800; }
#clear-btn { padding: 10px 18px; background: #431407; color: white; border: none; border-radius: 8px; }
"""
coffee = A(
    id="js-coffee-order-l3", title="Coffee Order Kiosk", technology="combined", module="Basic DOM manipulation", topic="Basic rendering", difficulty=3, duration=40, type="build-from-scratch",
    description="Build a kiosk with three products, a running total and an order line listing every item added.",
    objective="Combine HTML, CSS and JavaScript independently with string concatenation for a running order summary.",
    required_concepts=[J(n) for n in ["String concatenation", "Compound assignment operators", "onclick", "Updating multiple HTML elements"]], allowed_concepts=BASE_JS + BASE_WEB,
    instructions="Required IDs: `espresso-btn` (€2.20), `latte-btn` (€3.40), `cookie-btn` (€1.80), `clear-btn`, `total-el`, `order-el`.\n\nEvery add appends the product name followed by a space to `#order-el` (e.g. `Espresso Latte `) and adds the price to `#total-el`. Clear resets the total to 0 and the order text to `-`. Floating-point results like 5.6000000001 are acceptable only if they display within 0.01 – try to avoid them.",
    requirements=[{"id": "r1", "text": "Three product buttons add their prices"}, {"id": "r2", "text": "Order line lists added products in order"}, {"id": "r3", "text": "Clear resets total and order"}],
    starter_files={"index.html": page("Brew Bar", "    <!-- kiosk here -->"), "index.css": "", "index.js": ""},
    solution_files={"index.html": page("Brew Bar", CO_SOL_BODY), "index.css": CO_CSS,
                    "index.js": "let total = 0\nlet order = \"\"\nconst totalEl = document.getElementById(\"total-el\")\nconst orderEl = document.getElementById(\"order-el\")\n\nfunction render() {\n    totalEl.textContent = Math.round(total * 100) / 100\n    orderEl.textContent = order\n}\nfunction addEspresso() { total += 2.2; order += \"Espresso \"; render() }\nfunction addLatte() { total += 3.4; order += \"Latte \"; render() }\nfunction addCookie() { total += 1.8; order += \"Cookie \"; render() }\nfunction clearOrder() { total = 0; order = \"\"; render(); orderEl.textContent = \"-\" }\n"},
    tests=[T("t1", "Espresso + Latte = 5.60", "r1", [click("#espresso-btn"), click("#latte-btn"), num("#total-el", 5.6)]),
           T("t2", "Cookie x2 = 3.60", "r1", [click("#cookie-btn"), click("#cookie-btn"), num("#total-el", 3.6)], hidden=True),
           T("t3", "Order line lists products", "r2", [click("#latte-btn"), click("#cookie-btn"), {"op": "text", "sel": "#order-el", "contains": "Latte Cookie"}]),
           T("t4", "Clear resets", "r3", [click("#latte-btn"), click("#clear-btn"), num("#total-el", 0), {"op": "text", "sel": "#order-el", "equals": "-"}])],
    hints=["Two pieces of state: a number and a growing piece of text.", "You need IDs exactly as listed; check index.html first if tests say 'not implemented'.", "order += \"Latte \" appends text.", "function addLatte() {\n  total += 3.4\n  order += \"Latte \"\n  render both\n}"],
    design={"palette": ["#fff7ed", "#431407"], "fonts": "Inter 700/800"},
)

# ---------------- Scoreboard intermediate (needs conditionals) ----------------
SB2_SOL = SB_SOL + """
function highlight() {
    homeEl.classList.remove("leader")
    guestEl.classList.remove("leader")
    if (home > guest) {
        homeEl.classList.add("leader")
    } else if (guest > home) {
        guestEl.classList.add("leader")
    }
}

function homeMinus() {
    if (home > 0) {
        home -= 1
        homeEl.textContent = home
    }
}
"""
SB2_SOL = SB2_SOL.replace("homeEl.textContent = home }", "homeEl.textContent = home; highlight() }").replace("guestEl.textContent = guest }", "guestEl.textContent = guest; highlight() }").replace("    guestEl.textContent = guest\n}", "    guestEl.textContent = guest\n    highlight()\n}")
SB2_BODY = SB_SOL_BODY.replace('<button id="home-3" onclick="homeThree()">+3</button>', '<button id="home-3" onclick="homeThree()">+3</button>\n                <button id="home-minus" onclick="homeMinus()">−1</button>')
scoreboard2 = A(
    id="js-scoreboard-l3-conditions", title="Scoreboard v2: Leader & Corrections", technology="combined", module="Conditionals (Blackjack)", topic="if", difficulty=3, duration=40, series="basketball",
    type="extend-project", description="Upgrade your scoreboard: highlight the leading team and allow score corrections that never go below zero.",
    objective="Use if / else if and comparison operators in an existing project.",
    required_concepts=[J(n) for n in ["if", "else if", "Comparison operators"]] + [J("classList")], allowed_concepts=BASE_JS + BASE_WEB + [J(n) for n in ["if", "else", "else if", "Comparison operators", "classList", "Booleans"]],
    prerequisites=[J("if"), J("Comparison operators")],
    instructions="Starting from a working scoreboard:\n1. After every score change, the leading team's score element gets the class `leader` (and the other loses it). On a tie, neither has it.\n2. `#home-minus` subtracts 1 from home, but never below 0.\n3. Add a `.leader` style (e.g. a glow).",
    requirements=[{"id": "r1", "text": "Leader gets the .leader class"}, {"id": "r2", "text": "Tie means no leader"}, {"id": "r3", "text": "Home correction never goes negative"}],
    starter_files={"index.html": page("Scoreboard v2", SB2_BODY), "index.css": SB_CSS, "index.js": SB_SOL + "\n// TODO: highlight the leader and add homeMinus()\n"},
    solution_files={"index.html": page("Scoreboard v2", SB2_BODY), "index.css": SB_CSS + ".leader { box-shadow: 0 0 0 4px #f94f6d; }\n", "index.js": SB2_SOL},
    tests=[T("t1", "Home leads → home has .leader", "r1", [click("#home-2"), {"op": "exists", "sel": "#home-score.leader"}, {"op": "exists", "sel": "#guest-score.leader", "count": 0}]),
           T("t2", "Lead switches to guest", "r1", [click("#home-1"), click("#guest-3"), {"op": "exists", "sel": "#guest-score.leader"}, {"op": "exists", "sel": "#home-score.leader", "count": 0}]),
           T("t3", "Tie → no leader", "r2", [click("#home-2"), click("#guest-2"), {"op": "exists", "sel": ".leader", "count": 0}]),
           T("t4", "Minus never below 0", "r3", [click("#home-minus"), click("#home-minus"), num("#home-score", 0), click("#home-1"), click("#home-minus"), num("#home-score", 0)], fn="homeMinus()")],
    hints=["You need to compare two numbers and decide which element to style.", "Write a highlight() function and call it from every score function.", "if (a > b) { ... } else if (b > a) { ... }. classList.add/remove toggle classes.", "remove leader from both\nif home > guest → add to home\nelse if guest > home → add to guest"],
    design={"palette": ["#1b244a", "#080001", "#f94f6d", "#9aabd8"], "interactions": "Leader score glows with 4px #f94f6d ring"},
)

# ---------------- Semantic blog (L3 HTML, semantic not yet studied) ----------------
BL_SOL = """    <header class="site-header"><a href="index.html" class="logo">Field Notes</a>
        <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>
    </header>
    <main>
        <article>
            <h1>Learning in small loops</h1>
            <p>Short practice sessions with fast feedback beat long passive videos.</p>
            <section><h2>Why it works</h2><p>Each loop ends with a check, so mistakes surface early.</p></section>
        </article>
        <aside><h2>About me</h2><p>Self-taught developer writing about practice.</p></aside>
    </main>
    <footer><p>© 2026 Field Notes</p></footer>"""
BL_CSS = """body { margin: 0; font-family: Georgia, serif; background: #fafaf9; color: #1c1917; }
.site-header { display: flex; justify-content: space-between; padding: 20px 40px; border-bottom: 1px solid #e7e5e4; }
.site-header a { color: #1c1917; margin-left: 16px; } .logo { font-weight: 700; margin-left: 0 !important; text-decoration: none; }
main { display: flex; gap: 40px; max-width: 960px; margin: 40px auto; padding: 0 20px; }
article { flex: 3; } aside { flex: 1; padding: 20px; background: #f5f5f4; border-radius: 8px; }
footer { text-align: center; color: #78716c; padding: 20px; }
"""
blog = A(
    id="html-semantic-blog-l3", title="Semantic Blog Layout (multi-page)", technology="html", module="Semantic HTML", topic="Header, nav, main, section, article, aside, footer", difficulty=3, duration=40,
    type="recreate-design", design_mode="creative",
    description="Mark up a blog post with semantic landmarks and link a second page (about.html) with a relative path.",
    objective="Choose the right semantic elements and build a multi-page structure.",
    required_concepts=[H("Semantic HTML"), H("Header, nav, main, section, article, aside, footer"), H("Relative and absolute paths"), H("Multi-page website structures")], allowed_concepts=BASE_WEB + [H("Links")],
    prerequisites=[H("Semantic HTML")],
    instructions="Creative freedom: style it however you like. Required structure: `header` with `nav` (links to `index.html` and `about.html`), `main` containing an `article` (with `h1`) and an `aside`, and a `footer`. Create **about.html** yourself in the file explorer – it must also have a `header` and an `h1`. Clicking the About link in the preview should open your page.",
    requirements=[{"id": "r1", "text": "Semantic landmarks used correctly"}, {"id": "r2", "text": "Navigation uses relative links"}, {"id": "r3", "text": "about.html exists with header and h1"}],
    starter_files={"index.html": page("Field Notes", "    <!-- semantic layout -->").replace('    <script src="index.js"></script>\n', ""), "index.css": "body { font-family: Georgia, serif; }\n"},
    solution_files={"index.html": page("Field Notes", BL_SOL).replace('    <script src="index.js"></script>\n', ""), "index.css": BL_CSS,
                    "about.html": page("About", '    <header class="site-header"><a href="index.html" class="logo">Field Notes</a></header>\n    <main><h1>About</h1><p>Hello!</p></main>').replace('    <script src="index.js"></script>\n', "")},
    tests=[T("t1", "header > nav, main, footer exist", "r1", [{"op": "exists", "sel": "body > header nav"}, {"op": "exists", "sel": "body > main", "count": 1}, {"op": "exists", "sel": "body > footer"}], file="index.html"),
           T("t2", "main has article with h1 and an aside", "r1", [{"op": "exists", "sel": "main article h1"}, {"op": "exists", "sel": "main aside"}], file="index.html"),
           T("t3", "Nav links are relative", "r2", [{"op": "attr", "sel": "nav a[href$='about.html']", "name": "href", "notStartsWith": "http"}], file="index.html"),
           T("t4", "about.html has header and h1", "r3", [{"op": "page", "file": "about.html", "sel": "header"}, {"op": "page", "file": "about.html", "sel": "h1"}], file="about.html")],
    hints=["Each landmark describes the role of its content, not its look.", "index.html for structure; create about.html via the + file button.", "header/nav/main/article/aside/footer behave like div but carry meaning.", "<header><nav><a href=\"about.html\">About</a></nav></header>\n<main><article>…</article><aside>…</aside></main>"],
    design={"palette": ["#fafaf9", "#1c1917", "#78716c"], "fonts": "Georgia serif"},
)

# ---------------- Password generator (intermediate, locked) ----------------
PW_BODY = """    <main class="gen">
        <h1>Generate a <span>random password</span></h1>
        <button id="gen-btn" onclick="generate()">Generate passwords</button>
        <div class="out"><p id="pw-1" class="pw"></p><p id="pw-2" class="pw"></p></div>
    </main>"""
PW_CSS = """body { margin: 0; min-height: 100vh; background: #1f2937; color: white; font-family: 'Inter', sans-serif; display: flex; justify-content: center; align-items: center; }
.gen { width: 480px; } h1 span { color: #4ade80; }
button { padding: 12px 18px; background: #10b981; border: none; border-radius: 6px; color: white; font-weight: 700; cursor: pointer; }
.out { display: flex; gap: 16px; margin-top: 20px; } .pw { flex: 1; min-height: 24px; padding: 10px; background: #273549; border-radius: 6px; color: #55f991; font-family: monospace; }
"""
password = A(
    id="js-password-generator-l3", title="Password Generator", technology="js", module="Loops and array methods", topic="for loops", difficulty=3, duration=45, type="build-from-scratch",
    description="Generate two different 15-character passwords from a character array every time the button is clicked.",
    objective="Arrays, for loops, Math.random and Math.floor.",
    required_concepts=[J(n) for n in ["Creating arrays", "Array length", "for loops", "Math.random()", "Math.floor()", "Return values"]], allowed_concepts=BASE_JS + [J(n) for n in ["Creating arrays", "Array indexes", "Array length", "for loops", "Math.random()", "Math.floor()", "Return values", "Accumulating values"]],
    prerequisites=[J("Creating arrays"), J("for loops"), J("Return values")],
    instructions="Write `generate()` which fills `#pw-1` and `#pw-2` with 15-character random passwords built from letters, digits and symbols stored in an array. Also write `randomPassword()` that **returns** one password string (tests call it directly).",
    requirements=[{"id": "r1", "text": "randomPassword() returns a 15-character string"}, {"id": "r2", "text": "Results are random"}, {"id": "r3", "text": "Button fills both password fields"}],
    starter_files={"index.html": page("Password Generator", PW_BODY), "index.css": PW_CSS, "index.js": "const characters = [\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\",\"a\",\"b\",\"c\",\"d\",\"e\",\"f\",\"0\",\"1\",\"2\",\"3\",\"4\",\"5\",\"~\",\"!\",\"@\",\"#\",\"$\",\"%\"]\n\n"},
    solution_files={"index.html": page("Password Generator", PW_BODY), "index.css": PW_CSS, "index.js": "const characters = [\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\",\"a\",\"b\",\"c\",\"d\",\"e\",\"f\",\"0\",\"1\",\"2\",\"3\",\"4\",\"5\",\"~\",\"!\",\"@\",\"#\",\"$\",\"%\"]\n\nfunction randomPassword() {\n    let pw = \"\"\n    for (let i = 0; i < 15; i++) {\n        pw += characters[Math.floor(Math.random() * characters.length)]\n    }\n    return pw\n}\n\nfunction generate() {\n    document.getElementById(\"pw-1\").textContent = randomPassword()\n    document.getElementById(\"pw-2\").textContent = randomPassword()\n}\n"},
    tests=[T("t1", "randomPassword() returns 15 chars", "r1", [{"op": "call", "fn": "randomPassword", "args": [], "length": 15}], fn="randomPassword()"),
           T("t2", "Two calls differ", "r2", [{"op": "callsDiffer", "fn": "randomPassword"}], fn="randomPassword()"),
           T("t3", "Button fills both fields", "r3", [click("#gen-btn"), {"op": "text", "sel": "#pw-1", "length": 15}, {"op": "text", "sel": "#pw-2", "length": 15}], fn="generate()")],
    hints=["Repeat 'pick a random character' 15 times.", "randomPassword() in index.js builds and returns the string.", "Math.floor(Math.random() * arr.length) is a random valid index.", "let pw = \"\"\nfor 15 times: pw += characters[randomIndex]\nreturn pw"],
    design={"palette": ["#1f2937", "#10b981", "#4ade80", "#273549"]},
)

SEED = [restaurant, gym, scoreboard, water, debug_tickets, greeting, business_card, product_card, pricing, coffee, scoreboard2, blog, password]

# ---------------- Scoreboard v3 / v4 (advanced + professional) ----------------
SB3_BODY = """    <main class="console">
        <header class="top">
            <p class="eyebrow">Courtside · Quarter <span id="quarter-el">1</span></p>
            <div class="clock-wrap">
                <p id="clock-el" class="clock">10:00</p>
                <div class="clock-btns">
                    <button id="start-btn" aria-label="Start clock">START</button>
                    <button id="pause-btn" aria-label="Pause clock">PAUSE</button>
                </div>
            </div>
            <p class="poss">Possession: <strong id="possession-el">HOME</strong> <button id="possession-btn" aria-label="Switch possession">⇄</button></p>
        </header>
        <section class="teams">
            <article class="team">
                <h2>HOME</h2>
                <p id="home-score" class="score">0</p>
                <div class="btns"><button id="home-1">+1</button><button id="home-2">+2</button><button id="home-3">+3</button></div>
                <p class="fouls">Fouls <span id="home-fouls">0</span> <button id="home-foul" aria-label="Home foul">+ foul</button></p>
            </article>
            <article class="team">
                <h2>GUEST</h2>
                <p id="guest-score" class="score">0</p>
                <div class="btns"><button id="guest-1">+1</button><button id="guest-2">+2</button><button id="guest-3">+3</button></div>
                <p class="fouls">Fouls <span id="guest-fouls">0</span> <button id="guest-foul" aria-label="Guest foul">+ foul</button></p>
            </article>
        </section>
        <section class="log">
            <div class="log-head"><h3>Event history</h3><button id="undo-btn">UNDO</button><button id="new-game">NEW GAME</button></div>
            <ul id="history-el" aria-live="polite"></ul>
        </section>
    </main>"""
SB3_CSS = """* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; background: #0b1023; color: #e8ecff; font-family: 'Inter', sans-serif; display: flex; justify-content: center; padding: 32px 16px; }
.console { width: 100%; max-width: 760px; }
.top { text-align: center; }
.eyebrow { margin: 0; letter-spacing: 3px; font-size: 12px; color: #8b95c9; text-transform: uppercase; }
.clock { font-family: monospace; font-size: 64px; margin: 6px 0; color: #ffd166; }
.clock-btns, .btns { display: flex; justify-content: center; gap: 8px; }
.poss { color: #8b95c9; }
.teams { display: flex; gap: 20px; margin: 24px 0; }
.team { flex: 1; background: #141b3a; border: 1px solid #27305e; border-radius: 14px; padding: 20px; text-align: center; }
h2 { margin: 0; letter-spacing: 3px; }
.score { font-family: monospace; font-size: 72px; margin: 8px 0 14px; color: #ff5d73; background: #05070f; border-radius: 10px; }
button { background: transparent; color: #c8d0ff; border: 2px solid #3a4590; border-radius: 8px; padding: 8px 12px; font-weight: 700; cursor: pointer; }
button:hover, button:focus-visible { border-color: #ffd166; color: #ffd166; outline: none; }
.fouls { color: #8b95c9; margin: 14px 0 0; }
.log { background: #141b3a; border: 1px solid #27305e; border-radius: 14px; padding: 16px 20px; }
.log-head { display: flex; align-items: center; gap: 8px; }
.log-head h3 { margin: 0; flex: 1; font-size: 15px; }
#history-el { list-style: none; padding: 0; margin: 10px 0 0; max-height: 180px; overflow: auto; font-family: monospace; color: #8b95c9; }
#history-el li { padding: 4px 0; border-bottom: 1px dashed #27305e; }
@media (max-width: 600px) { .teams { flex-direction: column; } .clock { font-size: 48px; } }
"""
SB3_JS = """const STORAGE_KEY = "fx-scoreboard"
const $ = (id) => document.getElementById(id)
const defaults = () => ({ home: 0, guest: 0, homeFouls: 0, guestFouls: 0, possession: "HOME", seconds: 600, history: [] })
const state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaults()
let timer = null

function pad(n) { return String(n).padStart(2, "0") }
function formatClock(s) { return pad(Math.floor(s / 60)) + ":" + pad(s % 60) }

function render() {
    $("home-score").textContent = state.home
    $("guest-score").textContent = state.guest
    $("home-fouls").textContent = state.homeFouls
    $("guest-fouls").textContent = state.guestFouls
    $("possession-el").textContent = state.possession
    $("clock-el").textContent = formatClock(state.seconds)
    const list = $("history-el")
    list.textContent = ""
    for (const e of [...state.history].reverse()) {
        const li = document.createElement("li")
        li.textContent = e.team.toUpperCase() + " +" + e.points
        list.append(li)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function score(team, points) { state[team] += points; state.history.push({ team, points }); render() }
function foul(team) { state[team + "Fouls"] += 1; render() }
function undo() { const last = state.history.pop(); if (last) state[last.team] -= last.points; render() }
function togglePossession() { state.possession = state.possession === "HOME" ? "GUEST" : "HOME"; render() }
function pause() { clearInterval(timer); timer = null }
function start() {
    if (timer) return
    timer = setInterval(() => {
        if (state.seconds > 0) { state.seconds -= 1; render() } else pause()
    }, 1000)
}
function newGame() { pause(); Object.assign(state, defaults()); render() }

for (const team of ["home", "guest"]) {
    for (const p of [1, 2, 3]) $(team + "-" + p).addEventListener("click", () => score(team, p))
    $(team + "-foul").addEventListener("click", () => foul(team))
}
$("undo-btn").addEventListener("click", undo)
$("possession-btn").addEventListener("click", togglePossession)
$("start-btn").addEventListener("click", start)
$("pause-btn").addEventListener("click", pause)
$("new-game").addEventListener("click", newGame)
render()
"""
ADV = BASE_JS + BASE_WEB + [J(n) for n in ["if", "else", "Comparison operators", "Strict equality", "Creating arrays", "push()", "pop()", "Creating objects", "Object properties", "Dot notation", "Bracket notation", "Arrow functions", "Parameters", "Arguments", "Return values", "for...of", "addEventListener()", "createElement()", "append()", "setInterval()", "clearInterval()", "localStorage", "JSON.stringify() and JSON.parse()", "Template literals", "Math.floor()", "Ternary operators", "Logical OR", "Spread syntax", "String methods"]]
HOOKS = "`#home-score #guest-score #home-1 #home-2 #home-3 #guest-1 #guest-2 #guest-3 #home-foul #guest-foul #home-fouls #guest-fouls #possession-el #possession-btn #clock-el #start-btn #pause-btn #undo-btn #history-el #new-game`"
SB3_TESTS = [
    T("t1", "Scores add up per team", "r1", [click("#home-3"), click("#home-2"), click("#guest-1"), num("#home-score", 5), num("#guest-score", 1)]),
    T("t2", "Fouls count per team", "r2", [click("#home-foul"), click("#home-foul"), click("#guest-foul"), num("#home-fouls", 2), num("#guest-fouls", 1)]),
    T("t3", "Possession toggles HOME ⇄ GUEST", "r2", [{"op": "text", "sel": "#possession-el", "equals": "HOME"}, click("#possession-btn"), {"op": "text", "sel": "#possession-el", "equals": "GUEST"}, click("#possession-btn"), {"op": "text", "sel": "#possession-el", "equals": "HOME"}]),
    T("t4", "History lists every score event", "r3", [click("#home-2"), click("#guest-3"), {"op": "exists", "sel": "#history-el li", "count": 2}, {"op": "text", "sel": "#history-el", "contains": "GUEST +3"}]),
    T("t5", "Undo reverts the last score event", "r3", [click("#home-2"), click("#home-3"), click("#undo-btn"), num("#home-score", 2), {"op": "exists", "sel": "#history-el li", "count": 1}], fn="undo()"),
    T("t6", "Undo on an empty history is safe", "r3", [click("#undo-btn"), num("#home-score", 0), {"op": "noErrors"}], hidden=True),
    T("t7", "Clock starts at 10:00 and counts down", "r4", [{"op": "text", "sel": "#clock-el", "equals": "10:00"}, click("#start-btn"), {"op": "wait", "ms": 1150}, {"op": "text", "sel": "#clock-el", "equals": "09:59"}]),
    T("t8", "Pause stops the clock", "r4", [click("#start-btn"), {"op": "wait", "ms": 1150}, click("#pause-btn"), {"op": "wait", "ms": 1200}, {"op": "text", "sel": "#clock-el", "equals": "09:59"}]),
    T("t9", "State is saved to localStorage", "r5", [click("#home-3"), {"op": "storage", "contains": "3"}]),
    T("t10", "NEW GAME resets everything", "r5", [click("#home-3"), click("#guest-foul"), click("#new-game"), num("#home-score", 0), num("#guest-fouls", 0), {"op": "exists", "sel": "#history-el li", "count": 0}]),
]
scoreboard3 = A(
    id="js-scoreboard-l4-console", title="Scoreboard v3: Game Console", technology="combined", module="Browser functionality", topic="setInterval()", difficulty=4, duration=120, series="basketball",
    type="build-from-scratch", description="Build a full basketball game console: game clock, fouls, possession, undo, event history and saving to localStorage.",
    objective="Plan state as an object, render it from one function, use timers and persist with localStorage.",
    required_concepts=[J(n) for n in ["setInterval()", "clearInterval()", "localStorage", "Creating objects", "push()", "pop()", "addEventListener()"]], allowed_concepts=ADV,
    prerequisites=[J("setInterval()"), J("localStorage"), J("Creating objects")],
    instructions="You only get linked, empty files. Recreate the console from the reference and make it work.\n\n- Points +1/+2/+3 per team, fouls per team, possession toggle\n- Every score event is added to a history list (newest first, e.g. `HOME +2`)\n- UNDO reverts the last score event; safe when history is empty\n- Clock starts at `10:00`, START counts down every second, PAUSE stops it\n- Save the whole state in localStorage after every change; NEW GAME resets everything\n\nRequired IDs (the tests use them): " + HOOKS,
    requirements=[{"id": "r1", "text": "Scores per team"}, {"id": "r2", "text": "Fouls and possession"}, {"id": "r3", "text": "Event history with undo"}, {"id": "r4", "text": "Game clock with start and pause"}, {"id": "r5", "text": "Persistence and new game"}],
    starter_files={"index.html": page("Game Console", "    <!-- Build the game console here -->"), "index.css": "", "index.js": ""},
    solution_files={"index.html": page("Game Console", SB3_BODY), "index.css": SB3_CSS, "index.js": SB3_JS},
    tests=SB3_TESTS,
    hints=["Keep ALL game data in one object and write one render() that shows it.", "index.js: score(team, points), undo(), start()/pause() and render() are the heart.",
           "setInterval returns an id you must keep to clearInterval later. history.pop() returns the last event so you can subtract its points.", "score(team, p): state[team] += p; state.history.push({team, p}); render()\nundo(): last = history.pop(); if last → subtract; render()"],
    acceptance=["All automated tests pass", "Layout resembles the reference on desktop and stacks on mobile"],
    design={"palette": ["#0b1023", "#141b3a", "#27305e", "#ff5d73", "#ffd166", "#8b95c9"], "fonts": "Inter + monospace digits", "spacing": "max-width 760px, 20px gaps, 14px radius",
            "components": "Clock header, two team cards, history log", "interactions": "Buttons turn yellow on hover/focus; teams stack below 600px"},
)

SB4_JS = SB3_JS.replace("render()\n\"\"\"", "") + """
const KEYS = { q: ["home", 1], w: ["home", 2], e: ["home", 3], i: ["guest", 1], o: ["guest", 2], p: ["guest", 3] }
document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT") return
    const key = event.key.toLowerCase()
    if (KEYS[key]) score(...KEYS[key])
    else if (key === "u") undo()
    else if (key === " ") { event.preventDefault(); timer ? pause() : start() }
})
$("apply-minutes").addEventListener("click", () => {
    const minutes = Number($("minutes-input").value)
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 20) {
        $("config-error").textContent = "Enter whole minutes between 1 and 20"
        return
    }
    $("config-error").textContent = ""
    pause()
    state.seconds = minutes * 60
    render()
})
"""
SB4_BODY = SB3_BODY.replace("""        <section class="log">""", """        <section class="config">
            <label for="minutes-input">Quarter length (minutes)</label>
            <input id="minutes-input" type="number" min="1" max="20" value="10">
            <button id="apply-minutes">APPLY</button>
            <p id="config-error" role="alert"></p>
        </section>
        <section class="log">""")
SB4_CSS = SB3_CSS + ".config { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; color: #8b95c9; flex-wrap: wrap; }\n.config input { width: 70px; padding: 8px; background: #05070f; color: #e8ecff; border: 2px solid #3a4590; border-radius: 8px; }\n#config-error { color: #ff5d73; margin: 0; }\n"
scoreboard4 = A(
    id="js-scoreboard-l5-pro", title="Courtside Pro: Configurable Scoreboard", technology="combined", module="Professional JavaScript", topic="Application state", difficulty=5, duration=180, series="basketball",
    type="build-from-scratch", design_mode="creative",
    description="Client brief from Courtside Club: a professional, keyboard-driven scoreboard console with configurable rules, accessibility and persistence.",
    objective="Design maintainable state + rendering, keyboard shortcuts, input validation and accessible feedback from scratch.",
    required_concepts=[J(n) for n in ["Application state", "Keyboard events", "Input validation", "localStorage", "setInterval()", "addEventListener()"]], allowed_concepts=ADV + [J(n) for n in ["Keyboard events", "Input validation", "Application state", "Event objects", "Number()", "Edge cases", "Accessibility"]],
    prerequisites=[J("Keyboard events"), J("Application state")],
    instructions="""**Brief — Courtside Club (product owner)**

> "Our table officials run games from a laptop. They need to score without touching the mouse, change the quarter length per competition and never lose the score when the browser reloads."

**User stories**
- As an official I press `Q`/`W`/`E` for HOME +1/+2/+3 and `I`/`O`/`P` for GUEST, `U` to undo and `Space` to start/pause the clock.
- As an official I set the quarter length (1–20 whole minutes) in `#minutes-input` and press `#apply-minutes`; invalid values show a message in `#config-error` and change nothing.
- Everything from Scoreboard v3 (fouls, possession, history, undo, persistence, NEW GAME).

**Non-functional:** responsive down to 375px, visible focus states, history announced to screen readers (`aria-live`), state in one object rendered by one function.

Required IDs: """ + HOOKS + " `#minutes-input #apply-minutes #config-error`",
    requirements=[{"id": "r1", "text": "Keyboard shortcuts for scoring, undo and clock"}, {"id": "r2", "text": "Configurable quarter length with validation"}, {"id": "r3", "text": "All v3 game features"}, {"id": "r4", "text": "Accessibility: live history, labelled input"}],
    starter_files={"index.html": "", "index.css": "", "index.js": ""},
    solution_files={"index.html": page("Courtside Pro", SB4_BODY), "index.css": SB4_CSS, "index.js": SB4_JS + "render()\n"},
    tests=[T("t1", "Q W E add 1+2+3 to HOME", "r1", [{"op": "key", "key": "q"}, {"op": "key", "key": "w"}, {"op": "key", "key": "e"}, num("#home-score", 6)]),
           T("t2", "P adds 3 to GUEST, U undoes it", "r1", [{"op": "key", "key": "p"}, num("#guest-score", 3), {"op": "key", "key": "u"}, num("#guest-score", 0)]),
           T("t3", "Space starts the clock", "r1", [{"op": "key", "key": " "}, {"op": "wait", "ms": 1150}, {"op": "text", "sel": "#clock-el", "equals": "09:59"}]),
           T("t4", "Apply 5 minutes sets clock to 05:00", "r2", [{"op": "input", "sel": "#minutes-input", "value": "5"}, click("#apply-minutes"), {"op": "text", "sel": "#clock-el", "equals": "05:00"}]),
           T("t5", "Invalid minutes show an error and keep the clock", "r2", [{"op": "input", "sel": "#minutes-input", "value": "0"}, click("#apply-minutes"), {"op": "text", "sel": "#config-error", "notEmpty": True}, {"op": "text", "sel": "#clock-el", "equals": "10:00"}]),
           T("t6", "Clicks, fouls, possession and history still work", "r3", [click("#home-2"), click("#guest-foul"), click("#possession-btn"), num("#home-score", 2), num("#guest-fouls", 1), {"op": "text", "sel": "#possession-el", "equals": "GUEST"}, {"op": "exists", "sel": "#history-el li", "count": 1}]),
           T("t7", "State persists in localStorage", "r3", [click("#guest-3"), {"op": "storage", "contains": "3"}]),
           T("t8", "History is aria-live, input has a label", "r4", [{"op": "attr", "sel": "#history-el", "name": "aria-live", "notStartsWith": "off"}, {"op": "exists", "sel": "label[for='minutes-input']"}], file="index.html")],
    hints=["Separate state, rendering and input handling – keyboard and buttons should call the same functions.", "One keydown listener on document; a lookup object maps keys to actions.",
           "event.key gives the pressed key. Number(value) + Number.isInteger validates whole numbers.", "keys = { q: ['home', 1], ... }\non keydown: if keys[key] → score(...keys[key])"],
    acceptance=["All automated tests pass", "Works at 375px wide", "Focus states visible"],
    design={"palette": ["#0b1023", "#141b3a", "#ff5d73", "#ffd166"], "fonts": "your choice", "components": "Clock, two teams, config row, history", "interactions": "Keyboard-first; focus visible"},
)
SEED += [scoreboard3, scoreboard4]

# ---------------- v2: shot clock, timeouts (L4) + statistics, export (L5) ----------------
SBX_JS = """const STORAGE_KEY = "fx-scoreboard"
const SHOT = 24
const $ = (id) => document.getElementById(id)
const TEAMS = ["home", "guest"]
const defaults = () => ({
    home: 0, guest: 0, homeFouls: 0, guestFouls: 0, homeTimeouts: 3, guestTimeouts: 3,
    possession: "HOME", seconds: 600, quarterSeconds: 600, shot: SHOT, history: [],
    stats: { home: { 1: 0, 2: 0, 3: 0 }, guest: { 1: 0, 2: 0, 3: 0 } },
})
const state = { ...defaults(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }
let timer = null

function pad(n) { return String(n).padStart(2, "0") }
function formatClock(s) { return pad(Math.floor(s / 60)) + ":" + pad(s % 60) }
function label(e) { return e.points ? e.team.toUpperCase() + " +" + e.points : e.label }

function render() {
    for (const team of TEAMS) {
        $(team + "-score").textContent = state[team]
        $(team + "-fouls").textContent = state[team + "Fouls"]
        $(team + "-timeouts").textContent = state[team + "Timeouts"]
        const statsEl = $(team + "-stats")
        if (statsEl) statsEl.textContent = [1, 2, 3].map((p) => p + "PT " + state.stats[team][p]).join(" · ")
    }
    $("possession-el").textContent = state.possession
    $("clock-el").textContent = formatClock(state.seconds)
    $("shot-el").textContent = state.shot
    const list = $("history-el")
    list.textContent = ""
    for (const e of [...state.history].reverse()) {
        const li = document.createElement("li")
        li.textContent = label(e)
        list.append(li)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function score(team, points) {
    state[team] += points
    state.stats[team][points] += 1
    state.history.push({ team, points })
    render()
}
function foul(team) { state[team + "Fouls"] += 1; render() }
function undo() {
    const last = state.history.pop()
    if (last && last.points) {
        state[last.team] -= last.points
        state.stats[last.team][last.points] -= 1
    }
    render()
}
function togglePossession() {
    state.possession = state.possession === "HOME" ? "GUEST" : "HOME"
    state.shot = SHOT
    render()
}
function resetShot() { state.shot = SHOT; render() }
function pause() { clearInterval(timer); timer = null }
function timeout(team) {
    if (state[team + "Timeouts"] === 0) return
    state[team + "Timeouts"] -= 1
    pause()
    state.history.push({ label: team.toUpperCase() + " TIMEOUT" })
    render()
}
function tick() {
    if (state.seconds === 0) return pause()
    state.seconds -= 1
    state.shot -= 1
    if (state.shot <= 0) {
        state.history.push({ label: state.possession + " SHOT CLOCK VIOLATION" })
        state.possession = state.possession === "HOME" ? "GUEST" : "HOME"
        state.shot = SHOT
    }
    render()
}
function start() { if (!timer) timer = setInterval(tick, 1000) }
function newGame() {
    pause()
    const quarter = state.quarterSeconds
    Object.assign(state, defaults(), { seconds: quarter, quarterSeconds: quarter })
    render()
}

for (const team of TEAMS) {
    for (const p of [1, 2, 3]) $(team + "-" + p).addEventListener("click", () => score(team, p))
    $(team + "-foul").addEventListener("click", () => foul(team))
    $(team + "-timeout").addEventListener("click", () => timeout(team))
}
$("undo-btn").addEventListener("click", undo)
$("possession-btn").addEventListener("click", togglePossession)
$("shot-reset-btn").addEventListener("click", resetShot)
$("start-btn").addEventListener("click", start)
$("pause-btn").addEventListener("click", pause)
$("new-game").addEventListener("click", newGame)
"""
SBX_PRO_JS = """
function exportGame() {
    const data = JSON.stringify({
        exportedAt: new Date().toISOString(), home: state.home, guest: state.guest,
        fouls: { home: state.homeFouls, guest: state.guestFouls },
        timeouts: { home: state.homeTimeouts, guest: state.guestTimeouts },
        stats: state.stats, history: state.history.map(label),
    }, null, 2)
    $("export-el").textContent = data
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([data], { type: "application/json" }))
    link.download = "courtside-game.json"
    link.click()
}
$("export-btn").addEventListener("click", exportGame)

const KEYS = { q: () => score("home", 1), w: () => score("home", 2), e: () => score("home", 3),
    i: () => score("guest", 1), o: () => score("guest", 2), p: () => score("guest", 3),
    a: () => foul("home"), l: () => foul("guest"), x: togglePossession, u: undo, r: resetShot }
document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT") return
    const key = event.key.toLowerCase()
    if (KEYS[key]) KEYS[key]()
    else if (key === " ") { event.preventDefault(); timer ? pause() : start() }
})
$("apply-minutes").addEventListener("click", () => {
    const minutes = Number($("minutes-input").value)
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 20) {
        $("config-error").textContent = "Enter whole minutes between 1 and 20"
        return
    }
    $("config-error").textContent = ""
    pause()
    state.seconds = minutes * 60
    state.quarterSeconds = minutes * 60
    render()
})
"""
_shot = """            <p class="poss">Shot clock <strong id="shot-el" aria-live="off">24</strong> <button id="shot-reset-btn" aria-label="Reset shot clock">24</button></p>
            <p class="poss">Possession:"""
SBX_BODY = SB3_BODY.replace('            <p class="poss">Possession:', _shot)
for _t in ("home", "guest"):
    SBX_BODY = SBX_BODY.replace(f'<p class="fouls">Fouls <span id="{_t}-fouls">0</span> <button id="{_t}-foul" aria-label="{_t.title()} foul">+ foul</button></p>',
        f'<p class="fouls">Fouls <span id="{_t}-fouls">0</span> <button id="{_t}-foul" aria-label="{_t.title()} foul">+ foul</button></p>\n                <p class="fouls">Timeouts <span id="{_t}-timeouts">3</span> <button id="{_t}-timeout" aria-label="{_t.title()} timeout">TIMEOUT</button></p>')
SBX_PRO_BODY = SBX_BODY
for _t in ("home", "guest"):
    SBX_PRO_BODY = SBX_PRO_BODY.replace(f'<p id="{_t}-score" class="score">0</p>', f'<p id="{_t}-score" class="score" aria-live="polite">0</p>\n                <p id="{_t}-stats" class="fouls">1PT 0 · 2PT 0 · 3PT 0</p>')
SBX_PRO_BODY = SBX_PRO_BODY.replace('<button id="new-game">NEW GAME</button></div>', '<button id="new-game">NEW GAME</button><button id="export-btn">EXPORT</button></div>') \
    .replace('<ul id="history-el" aria-live="polite"></ul>', '<ul id="history-el" aria-live="polite"></ul>\n            <pre id="export-el" class="export"></pre>') \
    .replace("        <section class=\"log\">", """        <section class="config">
            <label for="minutes-input">Quarter length (minutes)</label>
            <input id="minutes-input" type="number" min="1" max="20" value="10">
            <button id="apply-minutes">APPLY</button>
            <p id="config-error" role="alert"></p>
        </section>
        <section class="log">""", 1)
SBX_CSS = SB3_CSS + ".export { max-height: 160px; overflow: auto; color: #8b95c9; font-size: 12px; white-space: pre-wrap; }\n.export:empty { display: none; }\n"
HOOKS2 = HOOKS[:-1] + " #shot-el #shot-reset-btn #home-timeout #guest-timeout #home-timeouts #guest-timeouts`"
EXTRA_L4 = [
    T("t11", "Shot clock counts down with the game clock", "r6", [{"op": "text", "sel": "#shot-el", "equals": "24"}, click("#start-btn"), {"op": "wait", "ms": 1150}, {"op": "text", "sel": "#shot-el", "equals": "23"}]),
    T("t12", "Possession change and reset button restore 24", "r6", [click("#start-btn"), {"op": "wait", "ms": 1150}, click("#pause-btn"), click("#possession-btn"), {"op": "text", "sel": "#shot-el", "equals": "24"}, click("#start-btn"), {"op": "wait", "ms": 1150}, click("#shot-reset-btn"), {"op": "text", "sel": "#shot-el", "equals": "24"}]),
    T("t13", "Timeout uses one of 3 and pauses the clock", "r7", [click("#start-btn"), {"op": "wait", "ms": 1150}, click("#home-timeout"), num("#home-timeouts", 2), {"op": "wait", "ms": 1200}, {"op": "text", "sel": "#clock-el", "equals": "09:59"}], fn="timeout()"),
    T("t14", "Timeouts never go below 0", "r7", [click("#guest-timeout"), click("#guest-timeout"), click("#guest-timeout"), click("#guest-timeout"), num("#guest-timeouts", 0), num("#home-timeouts", 3)], hidden=True),
    T("t15", "NEW GAME also resets possession, clock, shot clock and timeouts", "r5", [click("#possession-btn"), click("#home-timeout"), click("#new-game"), {"op": "text", "sel": "#possession-el", "equals": "HOME"}, {"op": "text", "sel": "#clock-el", "equals": "10:00"}, {"op": "text", "sel": "#shot-el", "equals": "24"}, num("#home-timeouts", 3)]),
]
scoreboard3.update(version=2, solution_files={"index.html": page("Game Console", SBX_BODY), "index.css": SBX_CSS, "index.js": SBX_JS + "render()\n"},
    tests=SB3_TESTS + EXTRA_L4, duration=150,
    requirements=scoreboard3["requirements"] + [{"id": "r6", "text": "24-second shot clock"}, {"id": "r7", "text": "Timeouts per team"}],
    description="Build a full basketball game console: game clock, 24-second shot clock, fouls, timeouts, possession, undo, event history and saving to localStorage.",
    instructions=scoreboard3["instructions"].replace("\n\nRequired IDs", "\n- **Shot clock** starts at `24`, counts down with the game clock, resets to 24 on possession change or with the reset button. At 0 possession switches (shot clock violation)\n- **Timeouts**: each team starts with 3; a timeout pauses the game clock, is logged and can never go below 0\n- NEW GAME resets everything, including possession, clocks and timeouts\n\nRequired IDs").replace(HOOKS, HOOKS2))
PRO_EXTRA = [
    T("t9", "Statistics count 1/2/3-pointers per team", "r5", [click("#home-1"), click("#home-3"), click("#home-3"), {"op": "text", "sel": "#home-stats", "contains": "3PT 2"}, {"op": "text", "sel": "#home-stats", "contains": "1PT 1"}, click("#undo-btn"), {"op": "text", "sel": "#home-stats", "contains": "3PT 1"}]),
    T("t10", "Export shows the game as JSON", "r5", [click("#home-2"), click("#guest-foul"), click("#export-btn"), {"op": "text", "sel": "#export-el", "contains": "\"home\": 2"}, {"op": "text", "sel": "#export-el", "contains": "HOME +2"}]),
    T("t11", "Keyboard: A/L fouls, X possession", "r1", [{"op": "key", "key": "a"}, {"op": "key", "key": "l"}, {"op": "key", "key": "l"}, {"op": "key", "key": "x"}, num("#home-fouls", 1), num("#guest-fouls", 2), {"op": "text", "sel": "#possession-el", "equals": "GUEST"}]),
    T("t12", "NEW GAME keeps the configured quarter length", "r2", [{"op": "input", "sel": "#minutes-input", "value": "8"}, click("#apply-minutes"), click("#home-3"), click("#new-game"), {"op": "text", "sel": "#clock-el", "equals": "08:00"}, num("#home-score", 0)]),
    T("t13", "Shot clock and timeouts work", "r3", [click("#home-timeout"), num("#home-timeouts", 2), click("#start-btn"), {"op": "wait", "ms": 1150}, {"op": "text", "sel": "#shot-el", "equals": "23"}]),
    T("t14", "Scores are announced to screen readers", "r4", [{"op": "attr", "sel": "#home-score", "name": "aria-live", "notStartsWith": "off"}, {"op": "attr", "sel": "#guest-score", "name": "aria-live", "notStartsWith": "off"}], file="index.html"),
]
scoreboard4.update(version=2, solution_files={"index.html": page("Courtside Pro", SBX_PRO_BODY), "index.css": SBX_CSS + ".config { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; color: #8b95c9; flex-wrap: wrap; }\n.config input { width: 70px; padding: 8px; background: #05070f; color: #e8ecff; border: 2px solid #3a4590; border-radius: 8px; }\n#config-error { color: #ff5d73; margin: 0; }\n", "index.js": SBX_JS + SBX_PRO_JS + "render()\n"},
    tests=scoreboard4["tests"] + PRO_EXTRA, duration=210,
    requirements=scoreboard4["requirements"] + [{"id": "r5", "text": "Game statistics and JSON export"}],
    instructions=scoreboard4["instructions"].replace("- Everything from Scoreboard v3", "- `A` / `L` add a foul for HOME / GUEST, `X` switches possession, `R` resets the shot clock.\n- As a coach I see statistics per team in `#home-stats` / `#guest-stats` as `1PT n · 2PT n · 3PT n` (undo corrects them).\n- As the club I export the game: `#export-btn` shows the game as JSON in `#export-el` (with `\"home\": <score>` and readable history like `HOME +2`) and downloads it as a .json file.\n- NEW GAME keeps the configured quarter length.\n- Everything from Scoreboard v3 including shot clock and timeouts").replace("history announced to screen readers (`aria-live`)", "scores and history announced to screen readers (`aria-live`)").replace(HOOKS, HOOKS2) + " `#home-stats #guest-stats #export-btn #export-el`")

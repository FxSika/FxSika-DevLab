import re

# source: "scrimba-public" = seen on Scrimba's public Learn JavaScript syllabus page;
# "your-list" = from your own curriculum list (not verified against Scrimba pages);
# "beyond" = professional extension beyond the verified Scrimba curriculum.
RAW = {
    "html": [
        ("Document basics", "your-list", ["HTML document structure", "DOCTYPE", "Head and body", "Elements and tags", "Attributes", "Headings", "Paragraphs", "Text formatting", "Comments", "Nesting", "Div and span"]),
        ("Links and media", "your-list", ["Links", "Relative and absolute paths", "Images", "Image attributes", "Alternative text", "Audio and video", "Responsive images"]),
        ("Content structures", "your-list", ["Buttons", "Lists", "Tables", "Classes and IDs", "Block and inline elements"]),
        ("Semantic HTML", "your-list", ["Semantic HTML", "Header, nav, main, section, article, aside, footer"]),
        ("Forms", "your-list", ["Forms", "Input fields", "Labels", "Textareas", "Select elements", "Radio buttons", "Checkboxes", "Fieldsets", "Form validation"]),
        ("Professional HTML", "beyond", ["Metadata", "Accessibility", "ARIA fundamentals", "Connecting CSS and JavaScript files", "Multi-page website structures"]),
    ],
    "css": [
        ("Selectors and cascade", "your-list", ["CSS syntax", "Element selectors", "Class selectors", "ID selectors", "Universal selector", "Descendant and child selectors", "Specificity", "Cascade", "Inheritance", "CSS reset"]),
        ("Colors and backgrounds", "your-list", ["Colors", "HEX, RGB, RGBA and HSL", "Background colors", "Background images", "Gradients", "Opacity"]),
        ("Typography", "your-list", ["Typography", "Font families", "Google Fonts", "Custom fonts and @font-face", "Font sizes and weights", "Text alignment", "Line height", "Letter spacing", "Text decorations", "Text shadows"]),
        ("Box model", "your-list", ["Width and height", "Min and max dimensions", "CSS measurement units", "Margin", "Padding", "Border", "Border radius", "Box model", "Box-sizing", "Box shadows", "Overflow", "Display properties"]),
        ("Flexbox", "your-list", ["Flexbox", "Flex-direction", "Justify-content", "Align-items", "Align-self", "Flex-grow, shrink and basis", "Flex-wrap", "Gap"]),
        ("Grid", "your-list", ["CSS Grid", "Grid rows and columns", "Grid template areas"]),
        ("Positioning", "your-list", ["Relative positioning", "Absolute positioning", "Fixed positioning", "Sticky positioning", "Z-index", "Object-fit", "Centering techniques"]),
        ("States and pseudo", "your-list", ["Pseudo-classes", "Pseudo-elements", "Hover", "Focus", "Active states", "Accessible interaction states"]),
        ("Responsive design", "your-list", ["Media queries", "Mobile-first design", "Responsive layouts", "Fluid typography", "calc()", "clamp()", "Container queries", "Responsive navigation"]),
        ("Motion", "your-list", ["Transitions", "Transformations", "Keyframe animations"]),
        ("CSS architecture", "beyond", ["CSS variables", "Dark mode", "Reusable components", "Professional CSS architecture"]),
    ],
    "js": [
        ("Passenger counter fundamentals", "scrimba-public", ["Connecting JavaScript to HTML", "console.log()", "Variables", "let, const and var", "Numbers", "Strings", "Mathematical operators", "Operator precedence", "Assignment and reassignment", "Increment and decrement", "Compound assignment operators", "String concatenation", "Basic syntax errors"]),
        ("Basic functions", "scrimba-public", ["Regular functions", "Function declarations", "Function calls", "Updating variables inside functions", "Multiple functions", "Function reuse", "Calling functions from other functions"]),
        ("Basic DOM manipulation", "scrimba-public", ["document.getElementById()", "Storing HTML elements in variables", "innerText", "textContent", "onclick", "Updating HTML content", "Counters", "Reset functions", "Updating multiple HTML elements", "Basic rendering"]),
        ("Conditionals (Blackjack)", "scrimba-public", ["Booleans", "Comparison operators", "Strict equality", "if", "else", "else if", "Logical AND", "Logical OR", "Logical NOT", "Truthy and falsy values", "Nested conditions", "Ternary operators", "Switch statements"]),
        ("Arrays and objects", "scrimba-public", ["Creating arrays", "Array indexes", "Array length", "push()", "pop()", "shift()", "unshift()", "slice()", "splice()", "includes()", "indexOf()", "Creating objects", "Object properties", "Dot notation", "Bracket notation", "Object methods", "Nested objects", "Arrays of objects", "Object.keys()", "Object.values()", "Object.entries()", "Destructuring", "Spread syntax", "Rest syntax"]),
        ("Function parameters and returns", "scrimba-public", ["Parameters", "Arguments", "Return values", "Default parameters", "Function expressions", "Arrow functions", "Global and local scope", "Callback functions", "Higher-order functions", "Closures"]),
        ("Loops and array methods", "scrimba-public", ["for loops", "while loops", "for...of", "for...in", "Nested loops", "Loop counters", "Accumulating values", "Rendering lists", "break and continue", "forEach()", "map()", "filter()", "find()", "findIndex()", "reduce()", "sort()", "some()", "every()", "Method chaining"]),
        ("Numbers and strings", "your-list", ["Number()", "parseInt()", "parseFloat()", "Type conversion", "Template literals", "String methods", "Math.random()", "Math.floor()", "Math.ceil()", "Math.round()", "Math.min() and Math.max()", "toFixed()", "Number formatting", "Floating-point precision", "Dates and times"]),
        ("Advanced DOM and events", "your-list", ["querySelector()", "querySelectorAll()", "addEventListener()", "Event objects", "Event targets", "Event bubbling", "Event delegation", "Input values", "Forms and FormData", "preventDefault()", "createElement()", "append()", "Removing elements", "Dynamic rendering", "innerHTML and security", "classList", "Dynamic styling", "Keyboard events", "Mouse events", "Modals", "Tabs", "Dropdowns", "Search", "Filtering"]),
        ("Browser functionality", "your-list", ["setTimeout()", "setInterval()", "clearInterval()", "Countdown timers", "localStorage", "sessionStorage", "JSON.stringify() and JSON.parse()", "Clipboard", "File downloads", "Browser APIs"]),
        ("Async JavaScript and APIs", "your-list", ["Synchronous vs asynchronous", "Event loop fundamentals", "Promises", "Promise chaining", "async and await", "Fetch API", "HTTP requests and methods", "JSON responses", "Status codes and headers", "Query parameters", "Loading and empty states", "Error handling with try/catch", "Network failures", "Pagination", "Modules, import and export"]),
        ("Professional JavaScript", "beyond", ["Code organization", "Separation of concerns", "Application state", "Reusable components", "Modular architecture", "Classes and constructors", "Prototypes", "Composition", "Immutable updates", "Debugging", "Refactoring", "Clean code", "Unit testing", "Edge cases", "Input validation", "Performance", "Debouncing and throttling", "Frontend security", "Maintainability"]),
    ],
}


def slug(tech, name):
    return tech + ":" + re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


CATALOG = []
for tech, modules in RAW.items():
    for module, source, topics in modules:
        for t in topics:
            CATALOG.append({"id": slug(tech, t), "tech": tech, "module": module, "name": t, "source": source})

IDS = {c["id"] for c in CATALOG}

_INITIAL_MODULES = {"Document basics", "Basic functions", "Basic DOM manipulation", "Flexbox"}
_INITIAL_NAMES = {
    "Links", "Images", "Image attributes", "Alternative text", "Buttons", "Lists", "Classes and IDs", "Connecting CSS and JavaScript files",
    "CSS syntax", "Element selectors", "Class selectors", "ID selectors", "Colors", "Background colors", "Typography", "Font families",
    "Font sizes and weights", "Text alignment", "Width and height", "Margin", "Padding", "Border", "Border radius", "Box model", "Display properties",
    "Connecting JavaScript to HTML", "console.log()", "Variables", "let, const and var", "Numbers", "Strings", "Mathematical operators",
    "Assignment and reassignment", "Increment and decrement", "Compound assignment operators", "String concatenation", "Basic syntax errors",
}
_EXCLUDE = {"Calling functions from other functions", "Function reuse"}


def initial_statuses():
    out = {}
    for c in CATALOG:
        ok = (c["module"] in _INITIAL_MODULES or c["name"] in _INITIAL_NAMES) and c["name"] not in _EXCLUDE
        if c["tech"] == "html" and c["module"] == "Document basics":
            ok = True
        out[c["id"]] = "available" if ok else "not_studied"
    out[slug("js", "Function reuse")] = "studying"
    return out

/* VisualDSA Playground: tabs, isolated JavaScript runner, and DSA lab */

document.addEventListener("DOMContentLoaded", () => {
    initWorkspaceTabs();
    initCodeEditor();
    initDSALab();
});

function initWorkspaceTabs() {
    const tabs = document.querySelectorAll(".workspace-tab");
    const panels = document.querySelectorAll(".workspace-panel");

    tabs.forEach(tab => tab.addEventListener("click", () => {
        tabs.forEach(item => item.classList.toggle("active", item === tab));
        panels.forEach(panel => panel.classList.toggle(
            "active", panel.id === tab.dataset.workspace
        ));
    }));
}

function initCodeEditor() {
    const editor = document.getElementById("codeEditor");
    const lineNumbers = document.getElementById("editorLineNumbers");
    const cursor = document.getElementById("editorCursorPosition");
    const unsaved = document.getElementById("unsavedIndicator");
    const output = document.getElementById("consoleOutput");
    const status = document.getElementById("executionStatus");
    const statusDot = document.getElementById("executionStatusDot");
    const timeLabel = document.getElementById("executionTime");
    const runButton = document.getElementById("runCode");
    if (!editor) return;

    const starter = `// Welcome to VisualDSA Playground!

const numbers = [10, 20, 30];

numbers.push(40);

console.log("Updated array:", numbers);
console.log("Total elements:", numbers.length);`;
    editor.value = starter;

    function updateLines() {
        const count = Math.max(1, editor.value.split("\n").length);
        lineNumbers.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
        lineNumbers.scrollTop = editor.scrollTop;
    }

    function updateCursor() {
        const before = editor.value.slice(0, editor.selectionStart).split("\n");
        cursor.textContent = `Line ${before.length}, Column ${before.at(-1).length + 1}`;
    }

    function setStatus(text, kind = "ready") {
        status.textContent = text;
        statusDot.style.background = kind === "error" ? "var(--danger)" :
            kind === "running" ? "var(--accent)" : "var(--success)";
    }

    function clearOutput() {
        output.innerHTML = '<span class="console-placeholder">Your program output will appear here.</span>';
        timeLabel.textContent = "";
        setStatus("Ready");
    }

    function appendOutput(message, level = "log") {
        if (output.querySelector(".console-placeholder")) output.innerHTML = "";
        const line = document.createElement("div");
        line.className = `console-line console-${level}`;
        line.textContent = message;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    }

    editor.addEventListener("input", () => {
        updateLines();
        updateCursor();
        unsaved.classList.add("visible");
    });
    editor.addEventListener("scroll", () => lineNumbers.scrollTop = editor.scrollTop);
    ["click", "keyup", "select"].forEach(type => editor.addEventListener(type, updateCursor));

    editor.addEventListener("keydown", event => {
        if (event.key === "Tab") {
            event.preventDefault();
            editor.setRangeText("    ", editor.selectionStart, editor.selectionEnd, "end");
            editor.dispatchEvent(new Event("input"));
        }
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            runCode();
        }
    });

    function runCode() {
        clearOutput();
        const code = editor.value;
        if (!code.trim()) {
            appendOutput("Nothing to run. Write some JavaScript first.", "error");
            setStatus("No code", "error");
            return;
        }

        runButton.disabled = true;
        setStatus("Running", "running");
        const started = performance.now();
        const frame = document.createElement("iframe");
        frame.title = "Isolated JavaScript execution";
        frame.setAttribute("sandbox", "allow-scripts");
        frame.style.display = "none";
        const runId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        let finished = false;

        function finish() {
            if (finished) return;
            finished = true;
            timeLabel.textContent = `${(performance.now() - started).toFixed(1)} ms`;
            runButton.disabled = false;
            frame.remove();
            window.removeEventListener("message", onMessage);
        }

        function onMessage(event) {
            if (event.source !== frame.contentWindow) return;
            const data = event.data;
            if (!data || data.runId !== runId) return;
            if (data.type === "console") {
                appendOutput(data.message, data.level);
            } else if (data.type === "done") {
                setStatus("Completed");
                finish();
            } else if (data.type === "error") {
                appendOutput(data.message, "error");
                setStatus("Error", "error");
                finish();
            }
        }

        window.addEventListener("message", onMessage);
        const safeCode = code.replace(/<\/script/gi, "<\\/script");
        frame.srcdoc = `<!doctype html><html><body><script>
(() => {
 const runId = ${JSON.stringify(runId)};
 const send = (type, payload={}) => parent.postMessage({runId,type,...payload},"*");
 const format = value => {
   if (typeof value === "string") return value;
   try { const out = JSON.stringify(value,null,2); return out === undefined ? String(value) : out; }
   catch { return String(value); }
 };
 ["log","info","debug","warn","error"].forEach(level => {
   console[level] = (...args) => send("console", {
     level: level === "warn" ? "warn" : level === "error" ? "error" : "log",
     message: args.map(format).join(" ")
   });
 });
 window.onerror = (message, source, line, column, error) => {
   send("error",{message:error && error.stack ? error.stack : String(message)+" (line "+line+")"});
   return true;
 };
 window.onunhandledrejection = event => send("error",{message:"Unhandled promise rejection: "+format(event.reason)});
 (async () => {
   try {
     await (async () => { ${safeCode} })();
     send("done");
   } catch(error) {
     send("error",{message:error && error.stack ? error.stack : String(error)});
   }
 })();
})();
<\/script></body></html>`;
        document.body.appendChild(frame);

        window.setTimeout(() => {
            if (!finished) {
                appendOutput("Execution stopped: time limit exceeded (5 seconds).", "error");
                setStatus("Timed out", "error");
                finish();
            }
        }, 5000);
    }

    document.getElementById("runCode")?.addEventListener("click", runCode);
    document.getElementById("resetCode")?.addEventListener("click", () => {
        editor.value = starter;
        updateLines();
        updateCursor();
        unsaved.classList.remove("visible");
        clearOutput();
    });
    document.getElementById("clearConsole")?.addEventListener("click", clearOutput);
    updateLines();
    updateCursor();
}

function initDSALab() {
    const structure = document.getElementById("dsaStructure");
    const operation = document.getElementById("dsaOperation");
    const valueInput = document.getElementById("dsaValue");
    const canvas = document.getElementById("dsaCanvas");
    const log = document.getElementById("dsaLog");
    const countLabel = document.getElementById("dsaLogCount");
    const title = document.getElementById("dsaVisualTitle");
    if (!structure || !canvas) return;

    const names = {
        array: "Array", stack: "Stack", queue: "Queue",
        linkedlist: "Linked List", bst: "Binary Search Tree", graph: "Graph"
    };
    const freshState = () => ({
        array: [], stack: [], queue: [], linkedlist: [],
        bst: null, graph: new Map()
    });
    let data = freshState();
    let count = 0;

    function logMessage(message, error = false) {
        if (log.querySelector(".console-placeholder")) log.innerHTML = "";
        const row = document.createElement("div");
        row.className = error ? "dsa-log-error" : "dsa-log-entry";
        row.textContent = `${String(++count).padStart(2, "0")}  ${message}`;
        log.appendChild(row);
        log.scrollTop = log.scrollHeight;
        countLabel.textContent = `${count} operation${count === 1 ? "" : "s"}`;
    }

    function emptyMessage(message) {
        const p = document.createElement("p");
        p.className = "dsa-placeholder";
        p.textContent = message;
        canvas.appendChild(p);
    }

    function renderLinear(values, type) {
        if (!values.length) return emptyMessage(`${names[type]} is empty.`);
        const wrap = document.createElement("div");
        wrap.className = `dsa-linear-view dsa-${type}-view`;
        values.forEach((value, index) => {
            const cell = document.createElement("div");
            cell.className = "dsa-value-item";
            const strong = document.createElement("strong");
            strong.textContent = String(value);
            cell.appendChild(strong);
            const small = document.createElement("small");
            small.textContent = type === "array" ? `Index ${index}` :
                type === "stack" ? (index === values.length - 1 ? "TOP" : "") :
                type === "queue" ? (index === 0 ? "FRONT" : index === values.length - 1 ? "REAR" : "") : "";
            if (small.textContent) cell.appendChild(small);
            wrap.appendChild(cell);
        });
        canvas.appendChild(wrap);
    }

    function renderLinkedList() {
        const values = data.linkedlist;
        if (!values.length) return emptyMessage("Linked List is empty.");
        const wrap = document.createElement("div");
        wrap.className = "dsa-linear-view dsa-linked-view";
        values.forEach((value, index) => {
            const cell = document.createElement("div");
            cell.className = "dsa-value-item";
            cell.textContent = String(value);
            wrap.appendChild(cell);
            if (index < values.length - 1) {
                const arrow = document.createElement("span");
                arrow.className = "dsa-arrow";
                arrow.textContent = "→";
                wrap.appendChild(arrow);
            }
        });
        const nil = document.createElement("span");
        nil.className = "dsa-null";
        nil.textContent = "NULL";
        wrap.appendChild(nil);
        canvas.appendChild(wrap);
    }

    function renderBST() {
        if (!data.bst) return emptyMessage("Binary Search Tree is empty.");
        const tree = document.createElement("div");
        tree.className = "dsa-tree";
        function build(node) {
            if (!node) return null;
            const branch = document.createElement("div");
            branch.className = "dsa-tree-branch";
            const cell = document.createElement("div");
            cell.className = "dsa-tree-node";
            cell.textContent = node.value;
            branch.appendChild(cell);
            if (node.left || node.right) {
                const children = document.createElement("div");
                children.className = "dsa-tree-children";
                [node.left, node.right].forEach(childNode => {
                    const slot = document.createElement("div");
                    slot.className = "dsa-tree-slot";
                    const child = build(childNode);
                    if (child) slot.appendChild(child);
                    children.appendChild(slot);
                });
                branch.appendChild(children);
            }
            return branch;
        }
        tree.appendChild(build(data.bst));
        canvas.appendChild(tree);
    }

    function renderGraph() {
        const vertices = [...data.graph.keys()];
        if (!vertices.length) return emptyMessage("Graph is empty.");
        const width = Math.max(canvas.clientWidth - 44, 280);
        const height = Math.max(canvas.clientHeight - 44, 230);
        const radius = Math.max(55, Math.min(width, height) * 0.35);
        const points = new Map();
        vertices.forEach((vertex, i) => {
            const angle = 2 * Math.PI * i / vertices.length - Math.PI / 2;
            points.set(vertex, {
                x: width / 2 + radius * Math.cos(angle),
                y: height / 2 + radius * Math.sin(angle)
            });
        });
        const svgNS = "http://www.w3.org/2000/svg";
        const area = document.createElement("div");
        area.className = "dsa-graph-area";
        area.style.width = `${width}px`;
        area.style.height = `${height}px`;
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.classList.add("dsa-graph-edges");
        vertices.forEach(from => data.graph.get(from).forEach(to => {
            if (vertices.indexOf(from) >= vertices.indexOf(to)) return;
            const a = points.get(from), b = points.get(to);
            const line = document.createElementNS(svgNS, "line");
            line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
            line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
            svg.appendChild(line);
        }));
        area.appendChild(svg);
        vertices.forEach(vertex => {
            const p = points.get(vertex);
            const node = document.createElement("div");
            node.className = "dsa-graph-node";
            node.textContent = vertex;
            node.style.left = `${p.x - 22}px`;
            node.style.top = `${p.y - 22}px`;
            area.appendChild(node);
        });
        canvas.appendChild(area);
    }

    function render() {
        const type = structure.value;
        title.textContent = names[type];
        canvas.innerHTML = "";
        if (type === "array" || type === "stack" || type === "queue") renderLinear(data[type], type);
        else if (type === "linkedlist") renderLinkedList();
        else if (type === "bst") renderBST();
        else renderGraph();
    }

    function numberFrom(raw) {
        if (raw.trim() === "" || !Number.isFinite(Number(raw))) return null;
        return Number(raw);
    }

    function bstFind(value) {
        let node = data.bst;
        while (node) {
            if (node.value === value) return true;
            node = value < node.value ? node.left : node.right;
        }
        return false;
    }

    function bstInsert(value) {
        if (!data.bst) {
            data.bst = { value, left: null, right: null };
            return true;
        }
        let node = data.bst;
        while (true) {
            if (value === node.value) return false;
            const side = value < node.value ? "left" : "right";
            if (!node[side]) {
                node[side] = { value, left: null, right: null };
                return true;
            }
            node = node[side];
        }
    }

    function bstDelete(node, value) {
        if (!node) return null;
        if (value < node.value) node.left = bstDelete(node.left, value);
        else if (value > node.value) node.right = bstDelete(node.right, value);
        else {
            if (!node.left) return node.right;
            if (!node.right) return node.left;
            let successor = node.right;
            while (successor.left) successor = successor.left;
            node.value = successor.value;
            node.right = bstDelete(node.right, successor.value);
        }
        return node;
    }

    function bstInorder(node, result = []) {
        if (!node) return result;
        bstInorder(node.left, result);
        result.push(node.value);
        bstInorder(node.right, result);
        return result;
    }

    function graphBFS() {
        const visited = new Set(), order = [];
        for (const start of data.graph.keys()) {
            if (visited.has(start)) continue;
            const queue = [start];
            visited.add(start);
            while (queue.length) {
                const current = queue.shift();
                order.push(current);
                data.graph.get(current).forEach(next => {
                    if (!visited.has(next)) {
                        visited.add(next);
                        queue.push(next);
                    }
                });
            }
        }
        return order;
    }

    function executeGraph(op, raw) {
        if (op === "traverse") {
            const order = graphBFS();
            logMessage(order.length ? `BFS traversal: ${order.join(" → ")}` : "Graph is empty.", !order.length);
            return;
        }
        if (op === "search") {
            const found = data.graph.has(raw);
            logMessage(found ? `Vertex ${raw} exists.` : `Vertex ${raw} was not found.`, !found);
            return;
        }
        if (!raw) return logMessage("Enter a vertex or edge first.", true);
        if (op === "insert") {
            if (raw.includes("-")) {
                const [a, b] = raw.split("-").map(x => x.trim());
                if (!a || !b || a === b) return logMessage("Use two different vertices, e.g. A-B.", true);
                if (!data.graph.has(a)) data.graph.set(a, new Set());
                if (!data.graph.has(b)) data.graph.set(b, new Set());
                data.graph.get(a).add(b);
                data.graph.get(b).add(a);
                logMessage(`Added edge ${a} — ${b}.`);
            } else {
                if (data.graph.has(raw)) return logMessage(`Vertex ${raw} already exists.`, true);
                data.graph.set(raw, new Set());
                logMessage(`Added vertex ${raw}.`);
            }
        } else if (op === "delete") {
            if (raw.includes("-")) {
                const [a, b] = raw.split("-").map(x => x.trim());
                if (!data.graph.has(a) || !data.graph.get(a).has(b)) return logMessage(`Edge ${raw} not found.`, true);
                data.graph.get(a).delete(b);
                data.graph.get(b).delete(a);
                logMessage(`Removed edge ${a} — ${b}.`);
            } else {
                if (!data.graph.has(raw)) return logMessage(`Vertex ${raw} not found.`, true);
                data.graph.delete(raw);
                data.graph.forEach(neighbours => neighbours.delete(raw));
                logMessage(`Removed vertex ${raw}.`);
            }
        }
        render();
    }

    function execute() {
        const type = structure.value, op = operation.value, raw = valueInput.value.trim();
        if (type === "graph") return executeGraph(op, raw);

        if (op === "traverse") {
            let values = [];
            if (type === "array" || type === "queue" || type === "linkedlist") values = [...data[type]];
            if (type === "stack") values = [...data.stack].reverse();
            if (type === "bst") values = bstInorder(data.bst);
            logMessage(values.length ? `${names[type]} traversal: ${values.join(" → ")}` : `${names[type]} is empty.`, !values.length);
            render();
            return;
        }

        if (!raw) return logMessage("Enter a value first.", true);

        if (op === "search") {
            let found;
            if (type === "bst") {
                const number = numberFrom(raw);
                if (number === null) return logMessage("BST values must be numbers.", true);
                found = bstFind(number);
            } else found = data[type].some(item => String(item) === raw);
            logMessage(found ? `${raw} was found.` : `${raw} was not found.`, !found);
            return;
        }

        if (type === "bst") {
            const number = numberFrom(raw);
            if (number === null) return logMessage("Enter a valid number for the BST.", true);
            if (op === "insert") {
                const added = bstInsert(number);
                logMessage(added ? `Inserted ${number} into the BST.` : `${number} already exists.`, !added);
            } else if (op === "delete") {
                if (!bstFind(number)) return logMessage(`${number} was not found.`, true);
                data.bst = bstDelete(data.bst, number);
                logMessage(`Deleted ${number} from the BST.`);
            }
            render();
            return;
        }

        const list = data[type];
        if (op === "insert") {
            list.push(raw);
            logMessage(`Inserted ${raw} into ${names[type]}.`);
        } else if (op === "delete") {
            let index = -1;
            if ((type === "array" || type === "linkedlist") && /^\d+$/.test(raw) && Number(raw) < list.length) {
                index = Number(raw);
            } else index = list.findIndex(item => String(item) === raw);
            if (index < 0) logMessage(`${raw} was not found in ${names[type]}.`, true);
            else logMessage(`Deleted ${list.splice(index, 1)[0]} from ${names[type]}.`);
        }
        render();
    }

    structure.addEventListener("change", render);
    document.getElementById("executeDSA")?.addEventListener("click", execute);
    valueInput.addEventListener("keydown", event => {
        if (event.key === "Enter") execute();
    });
    document.getElementById("resetDSA")?.addEventListener("click", () => {
        data = freshState();
        count = 0;
        log.innerHTML = '<span class="console-placeholder">Your operation history will appear here.</span>';
        countLabel.textContent = "0 operations";
        render();
    });
    render();
}

document.querySelectorAll(".clear-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.target;
    clearSection(target);
  });
});
function clearSection(type) {
    switch (type) {
        case "stack":
            stackOperationId++;
            stackBusy = false;
            stack = [];
            renderStack();
            showStackMessage("");
            break;

        case "queue":
            queueOperationId++;
            queueBusy = false;
            queue = [];
            renderQueue();
            showQueueMessage("");
            break;

        case "linkedlist":
            linkedListOperationId++;
            linkedListBusy = false;
            linkedList = [];
            renderLinkedList();
            showLLMessage("");
            break;

        case "bst":
            root = null;
            renderTree();
            document.getElementById("bstOutput").textContent = "";
            showBTMessage("");
            break;

        case "array":
            clearArray();
            break;

        case "graph":
            clearGraph();
            break;

        default:
            console.warn("Unknown structure:", type);
    }
}


/* ======================================
        ARRAY VISUALIZER
====================================== */
let arrayData = [];

const arrayContainer = document.getElementById("arrayContainer");
const arrayValue = document.getElementById("arrayValue");
const arrayIndex = document.getElementById("arrayIndex");

function showArrayMessage(message) {
    document.getElementById("arrayMessage").textContent = message;
}

function isValidNumber(value) {
    return String(value).trim() !== "" && Number.isFinite(Number(value));
}

function renderArray() {
    arrayContainer.innerHTML = "";

    arrayData.forEach((value, index) => {
        const element = document.createElement("div");
        element.className = "array-element";

        const valueBox = document.createElement("div");
        valueBox.className = "array-value";
        valueBox.textContent = value;

        const indexLabel = document.createElement("span");
        indexLabel.className = "array-index";
        indexLabel.textContent = `Index ${index}`;

        element.appendChild(valueBox);
        element.appendChild(indexLabel);
        arrayContainer.appendChild(element);
    });

    document.getElementById("arrayEmptyHint").style.display =
        arrayData.length === 0 ? "block" : "none";
}

// INSERT
document.getElementById("arrayInsert").addEventListener("click", () => {
    const value = arrayValue.value;
    const index = Number(arrayIndex.value);

    if (!isValidNumber(value) || arrayIndex.value.trim() === "") {
        showArrayMessage("Enter a valid number and index.");
        return;
    }

    if (!Number.isInteger(index) || index < 0 || index > arrayData.length) {
        showArrayMessage("Invalid insertion index.");
        return;
    }

    arrayData.splice(index, 0, Number(value));
    renderArray();
    showArrayMessage(`Inserted ${value} at index ${index}.`);

    arrayValue.value = "";
    arrayIndex.value = "";
});

// DELETE
document.getElementById("arrayDelete").addEventListener("click", () => {
    if (arrayIndex.value === "") {
        showArrayMessage("Enter an index to delete.");
        return;
    }

    const index = Number(arrayIndex.value);

    if (!Number.isInteger(index) || index < 0 || index >= arrayData.length) {
        showArrayMessage("Invalid deletion index.");
        return;
    }

    const removed = arrayData.splice(index, 1)[0];

    renderArray();
    showArrayMessage(`Deleted ${removed} from index ${index}.`);
    arrayIndex.value = "";
});

// UPDATE
document.getElementById("arrayUpdate").addEventListener("click", () => {
    const value = arrayValue.value;
    const index = Number(arrayIndex.value);

    if (!isValidNumber(value) || arrayIndex.value.trim() === "") {
        showArrayMessage("Enter a valid number and index.");
        return;
    }

    if (!Number.isInteger(index) || index < 0 || index >= arrayData.length) {
        showArrayMessage("Invalid update index.");
        return;
    }

    arrayData[index] = Number(value);

    renderArray();
    showArrayMessage(`Updated index ${index} to ${value}.`);

    arrayValue.value = "";
    arrayIndex.value = "";
});

// SEARCH
document.getElementById("arraySearch").addEventListener("click", () => {
    const value = arrayValue.value;

    if (!isValidNumber(value)) {
        showArrayMessage("Enter a valid number to search.");
        return;
    }

    const index = arrayData.indexOf(Number(value));

    renderArray();

    if (index === -1) {
        showArrayMessage(`${value} was not found.`);
        return;
    }

    arrayContainer.children[index].classList.add("highlight");

    showArrayMessage(`${value} found at index ${index}.`);
    arrayValue.value = "";
});

// CLEAR
function clearArray() {
    arrayData = [];
    renderArray();
    showArrayMessage("Array cleared.");
}

renderArray();


/*  ================================== 
            STACK & QUEUE 
========================================== */
const pushBtn = document.getElementById("pushBtn");
const popBtn = document.getElementById("popBtn");
const peekBtn = document.getElementById("peekBtn");
const enqueueBtn = document.getElementById("enqueueBtn");
const dequeueBtn = document.getElementById("dequeueBtn");
/*---------------------STACK FUNCTIONALITY--------------------------*/
pushBtn.addEventListener("click", () => {
  const input = document.getElementById("stackInput");
  const value = input.value;
  pushStack(value);
  input.value = ""; // clear input after push
});
popBtn.addEventListener("click", () => {
    popStack();
});
peekBtn.addEventListener("click", () => {
    peekStack();
});
/*---------------------QUEUE FUNCTIONALITY------------------------*/
enqueueBtn.addEventListener("click", () => {
    const input = document.getElementById("queueInput");
    const value = input.value;
    enqueue(value);
    input.value = "";
});
dequeueBtn.addEventListener("click", () => {
    dequeue();
});
/*-----------------MESSAGE FUNCTIONS---------------------*/
let stackMessageTimer = null;
let queueMessageTimer = null;
let llMessageTimer = null;
let btMessageTimer = null;

function showStackMessage(msg) {
    const message = document.getElementById("stackMessage");
    message.textContent = msg;
    clearTimeout(stackMessageTimer);
    if (msg) stackMessageTimer = setTimeout(() => { message.textContent = ""; }, 3000);
}

function showQueueMessage(msg) {
    const message = document.getElementById("queueMessage");
    message.textContent = msg;
    clearTimeout(queueMessageTimer);
    if (msg) queueMessageTimer = setTimeout(() => { message.textContent = ""; }, 3000);
}
/*---------------------------STACK LOGIC-------------------------*/
let stack = [];
let stackBusy = false;
let stackOperationId = 0;
function pushStack(value){
    if (stackBusy) return;
    if (value === ""){  
        showStackMessage("No input value!");
        return;
    }
    stack.push(value);
    renderStack();
    showStackMessage(`Pushed ${value}`);
}
function popStack(){
    if (stackBusy) return;
    if (stack.length === 0){
        showStackMessage("Stack Underflow")
        return;
    }
    stackBusy = true;
    const operationId = ++stackOperationId;
    const container = document.getElementById("stackContainer");
    const top = container.lastElementChild;
    if (top) top.classList.add("removing");

    setTimeout(() => {
        if (operationId !== stackOperationId) return;
        const poppedValue = stack.pop();
        renderStack();
        showStackMessage(`Popped ${poppedValue}`);
        stackBusy = false;
    }, 350);
}
function peekStack(){
    if (stack.length === 0){
        showStackMessage("Stack Underflow");
        return;
    }
    const top = stack[stack.length-1];
    showStackMessage(`Top element is: ${top}`);
}
function renderStack(){
    const stackContainer = document.getElementById("stackContainer");
    stackContainer.innerHTML = "";
    stack.forEach(item => {
        const stackElement = document.createElement("div");
        stackElement.className = "stack-item";
        stackElement.textContent = item;
        stackContainer.appendChild(stackElement);
    });
}
/*-------------------------------QUEUE LOGIC---------------------------*/
let queue = [];
let queueBusy = false;
let queueOperationId = 0;
function enqueue(value){
    if (queueBusy) return;
    if (value === ""){  
        showQueueMessage("No input value!");
        return;
    }
    queue.push(value);      //adds the element at the end (rear)
    renderQueue();  
    showQueueMessage(`Enqueued ${value} at the rear-end`);
}

function dequeue() {
    if (queueBusy) return;
    if (queue.length === 0) {
        showQueueMessage("Queue Underflow");
        return;
    }
    queueBusy = true;
    const operationId = ++queueOperationId;
    const container = document.getElementById("queueContainer");
    const firstElement = container.firstElementChild;
    if (firstElement) firstElement.classList.add("removing");

    setTimeout(() => {
        if (operationId !== queueOperationId) return;
        const removedValue = queue.shift();
        renderQueue();
        showQueueMessage(`Dequeued ${removedValue} from the front`);
        queueBusy = false;
    }, 350);
}

function renderQueue(){
    const queueContainer = document.getElementById("queueContainer");
    queueContainer.innerHTML = "";
    queue.forEach(item => {
        const queueElement = document.createElement("div");
        queueElement.className = "queue-item";
        queueElement.textContent = item;
        queueContainer.appendChild(queueElement);
    });
}




/*  ======================================== 
                LINKED LISTS 
=========================================== */
let linkedList = [];
let linkedListBusy = false;
let linkedListOperationId = 0;
const insertH = document.getElementById("insertHead");
const insertT = document.getElementById("insertTail");
const insertP = document.getElementById("insertPos");
const deleteH = document.getElementById("deleteHead");
const deleteT = document.getElementById("deleteTail");
const deleteP = document.getElementById("deletePos");
const traverseBtn = document.getElementById("traverse");
let llvalue = document.getElementById("llValue");
let llpos = document.getElementById("llPosition");

/*-------------------LINKED LIST FUNCTIONALITY---------------*/
insertH.addEventListener("click", () => {
    insertHead(llvalue.value);
    llvalue.value = "";
});
insertT.addEventListener("click", () =>{
    insertTail(llvalue.value);
    llvalue.value = "";
});
insertP.addEventListener("click", () => {
    insertPos(llvalue.value, llpos.value);
    llvalue.value = "";
    llpos.value = "";
});
deleteH.addEventListener("click", () => {
    deleteHead();
});
deleteT.addEventListener("click", () => {
    deleteTail();
});
deleteP.addEventListener("click", () => {
    deletePos(llpos.value);
    llvalue.value = "";
    llpos.value = "";
});
traverseBtn.addEventListener("click", () => {
    traversalLinkedList();
})
/*---------------------MESSAGE FUNCTION-----------------------*/
function showLLMessage(msg) {
    const llMessage = document.getElementById("llMessage");
    llMessage.textContent = msg;
    clearTimeout(llMessageTimer);
    if (msg) llMessageTimer = setTimeout(() => { llMessage.textContent = ""; }, 3000);
}
/*------------------------INSERTION FUNCTIONS-------------------*/
function insertHead(value){
    if (linkedListBusy) return;
    if (value === ""){
        showLLMessage("No input value");
        return;
    }
    linkedList.unshift(value);
    renderLinkedList();
    showLLMessage(`Inserted ${value} at head`);
}
function insertTail(value){
    if (linkedListBusy) return;
    if (value === ""){
        showLLMessage("No input value");
        return;
    }
    linkedList.push(value);
    renderLinkedList();
    showLLMessage(`Inserted ${value} at tail`);
}
function insertPos(value, index){
    if (linkedListBusy) return;
    const pos = Number(index);
    if (value === "" || index === "" || !Number.isInteger(pos)) {
        showLLMessage("Enter a value and a whole-number position.");
        return;
    }
    if (pos < 0 || pos > linkedList.length){
        showLLMessage("Invalid position value!");
        return;
    }
    linkedList.splice(pos, 0, value);
    renderLinkedList();
    showLLMessage(`Inserted ${value} at ${pos}`);
}
/*------------------------DELETION FUNCTIONS-------------------*/
function deleteHead() {
    if (linkedListBusy) return;
    if (linkedList.length === 0) {
        showLLMessage("Empty Linked List!");
        return;
    }

    linkedListBusy = true;
    const operationId = ++linkedListOperationId;
    const nodeToRemove = document.querySelector("#linkedListContainer .ll-node");
    if (nodeToRemove) nodeToRemove.classList.add("removing");

    setTimeout(() => {
        if (operationId !== linkedListOperationId) return;
        const removed = linkedList.shift();
        renderLinkedList();
        showLLMessage(`Deleted ${removed} from head`);
        linkedListBusy = false;
    }, 350);
}

function deleteTail() {
    if (linkedListBusy) return;
    if (linkedList.length === 0) {
        showLLMessage("Empty Linked List!");
        return;
    }

    linkedListBusy = true;
    const operationId = ++linkedListOperationId;
    const nodes = document.querySelectorAll("#linkedListContainer .ll-node");
    const nodeToRemove = nodes[nodes.length - 1];
    if (nodeToRemove) nodeToRemove.classList.add("removing");

    setTimeout(() => {
        if (operationId !== linkedListOperationId) return;
        const removed = linkedList.pop();
        renderLinkedList();
        showLLMessage(`Deleted ${removed} from tail`);
        linkedListBusy = false;
    }, 350);
}

function deletePos(index) {
    if (linkedListBusy) return;
    const pos = Number(index);

    if (linkedList.length === 0) {
        showLLMessage("Empty Linked List!");
        return;
    }
    if (String(index).trim() === "" || !Number.isInteger(pos) || pos < 0 || pos >= linkedList.length) {
        showLLMessage("Invalid position value!");
        return;
    }

    const nodes = document.querySelectorAll("#linkedListContainer .ll-node");
    const nodeToRemove = nodes[pos];
    if (!nodeToRemove) return;

    linkedListBusy = true;
    const operationId = ++linkedListOperationId;
    nodeToRemove.classList.add("removing");

    setTimeout(() => {
        if (operationId !== linkedListOperationId) return;
        const removed = linkedList.splice(pos, 1)[0];
        renderLinkedList();
        showLLMessage(`Deleted ${removed} from position ${pos}`);
        linkedListBusy = false;
    }, 350);
}
/*----------------------------TRAVERSAL FUNCTION---------------------*/
function setLLControl(disabled) {
  document.querySelectorAll("button").forEach(btn => {
    btn.disabled = disabled;
    btn.style.opacity = disabled ? "0.5" : "1";
  });
}
async function traversalLinkedList() {      //async/await allows to pause JS without freezing the UI
    if (linkedList.length === 0){
        showLLMessage("Linked List is Empty");
        return;
    }
    setLLControl(true);
    const container = document.getElementById("linkedListContainer");
    const nodes = container.querySelectorAll(".ll-node");
    let pointer = document.createElement("div");
    pointer.className = "ll-pointer";
    pointer.textContent = "PTR";
    for (let i = 0; i<nodes.length; i++){
    const node = nodes[i];
    node.style.position = "relative";
    node.appendChild(pointer);
    node.classList.add("active");
    node.scrollIntoView({ behavior: "smooth", inline: "center" });
    showLLMessage(`Visiting node ${i}`);
    await sleep(1000);
    node.classList.remove("active");
  }
  pointer.remove();               // clean up once
  setLLControl(false);
  showLLMessage("Traversal completed");
}
function sleep(ms){
    return new Promise(resolve => setTimeout(resolve, ms));
}
/*-----------------------LINKED LIST LOGIC-------------------------*/
function renderLinkedList(){
    const container = document.getElementById("linkedListContainer");
    container.innerHTML = "";
    if (linkedList.length === 0){
        const nullNode = document.createElement("div");
        nullNode.className = "ll-null";
        nullNode.textContent = "NULL";
        container.appendChild(nullNode);
        return;
    }
    //Head
    const head = document.createElement("div");
    head.className = "ll-head";
    head.textContent = "HEAD";
    container.appendChild(head);
    linkedList.forEach((value, index) => {
        //node 
        const node = document.createElement("div");
        node.className = "ll-node";
        const data = document.createElement("div");
        data.classList = "ll-data";
        data.textContent = value;
        const next = document.createElement("div");
        next.className = "ll-next";
        next.textContent = "Next";
        //adding all of these
        node.appendChild(data);
        node.appendChild(next);
        container.appendChild(node);
        //arrow for all, except last node
        if (index !== linkedList.length-1){
            const arrow = document.createElement("div");
            arrow.className = "ll-arrow";
            arrow.textContent = "→";
            container.appendChild(arrow);
        }
    });
    //Null
    const nullNode = document.createElement("div");
    nullNode.className = "ll-null";
    nullNode.textContent = "NULL";
    container.appendChild(nullNode);
}




/*  ======================================== 
                BINARY TREE 
=========================================== */
class TreeNode{
    constructor(value){
        this.value = value;
        this.left = null;   //one pointer
        this.right = null;  //another pointer
    }
}
let root = null;    //similar to the head of a linked list
const insertBT = document.getElementById("insertTree");
const deleteBT = document.getElementById("deleteTree");
const preorderBT = document.getElementById("preorderBtn");
const inorderBT = document.getElementById("inorderBtn");
const postorderBT = document.getElementById("postorderBtn");

/*----------BINARY TREE FUNCTIONALITY------------*/
insertBT.addEventListener("click", () => {
  const input = document.getElementById("treeValue");
  insertNode(input.value);
  input.value = "";
});
deleteBT.addEventListener("click", () => {
    const input = document.getElementById("treeValue");
    const rawValue = input.value.trim();

    if (rawValue === "" || !Number.isFinite(Number(rawValue))) {
        showBTMessage("Enter a valid number.");
        return;
    }

    const value = Number(rawValue);
    if (!searchBST(root, value)) {
        showBTMessage(`${value} was not found in the tree.`);
        input.value = "";
        return;
    }

    root = deleteNode(root, value);
    renderTree();
    showBTMessage(`${value} deleted successfully.`);
    input.value = "";
});
preorderBT.addEventListener("click", async () => {
    if (!root){
        showBTMessage("Tree is empty");
        return;
    }
    document.getElementById("bstOutput").textContent = "";
    setBSTControl(true);
    await preorderVisual(root);
    setBSTControl(false);
    const result = preorderTraversal(root);
    showBTMessage("Pre-Order: " + result.join(" → "));
});
inorderBT.addEventListener("click", async () => {
    if (!root){
        showBTMessage("Tree is empty");
        return;
    }
    document.getElementById("bstOutput").textContent = "";
    setBSTControl(true);
    await inorderVisual(root);
    setBSTControl(false)
    const result = inorderTraversal(root);
    showBTMessage("In-Order: " + result.join(" → "));
});
postorderBT.addEventListener("click", async () => {
    if (!root){
        showBTMessage("Tree is empty");
        return;
    }
    document.getElementById("bstOutput").textContent = "";
    setBSTControl(true);
    await postorderVisual(root);
    setBSTControl(false);
    const result = postorderTraversal(root);
    showBTMessage("Post-Order: " + result.join(" → "));
});
/*------MESSAGE FUNCTION----------*/
function showBTMessage(msg) {
    const btmessage = document.getElementById("btMessage");
    btmessage.textContent = msg;
    clearTimeout(btMessageTimer);
    if (msg) btMessageTimer = setTimeout(() => { btmessage.textContent = ""; }, 3500);
}
/*----------INSERTION FUNCTION----------*/
function insertNode(value) {
    if (String(value).trim() === "" || !Number.isFinite(Number(value))) {
        showBTMessage("Enter a valid number.");
        return;
    }

    value = Number(value);
    if (searchBST(root, value)) {
        showBTMessage("Duplicate values are not permitted!");
        return;
    }

    const newNode = new TreeNode(value);
    if (!root) root = newNode;
    else insertBST(root, newNode);

    renderTree();
    showBTMessage(`${value} inserted successfully.`);
}
/*-------------DELETION FUNCTION------------*/
function searchBST(node, value) {
    if (!node) return false;
    if (node.value === value) return true;
    return value < node.value
        ? searchBST(node.left, value)
        : searchBST(node.right, value);
}

function deleteNode(node, value) {
    if (!node) return null;

    if (value < node.value) {
        node.left = deleteNode(node.left, value);
    } else if (value > node.value) {
        node.right = deleteNode(node.right, value);
    } else {
        if (!node.left) return node.right;
        if (!node.right) return node.left;

        const successorNode = getMin(node.right);
        node.value = successorNode.value;
        node.right = deleteNode(node.right, successorNode.value);
    }

    return node;
}
function getMin(node){
    while (node.left) node = node.left;
    return node;
}
/*------------TRAVERSAL FUNCTION--------------*/
function preorderTraversal(node, result = []) {
    // ROOT -> LEFT -> RIGHT
    if (!node) return result;
    result.push(node.value);
    preorderTraversal(node.left, result);
    preorderTraversal(node.right, result);
    return result;
}

function inorderTraversal(node, result=[]){
    //LEFT -> ROOT -> RIGHT
    if (!node) return result;
    inorderTraversal(node.left, result);
    result.push(node.value);
    inorderTraversal(node.right, result);
    return result;
}
function postorderTraversal(node, result=[]){
    //LEFT -> RIGHT -> ROOT
    if (!node) return result;
    postorderTraversal(node.left, result);
    postorderTraversal(node.right, result);
    result.push(node.value);
    return result;
}
//=----FOR VISITING NODES ON TRAVERSALS----=//
async function preorderVisual(node){
    if (!node) return;
    await visitNode(node);
    await preorderVisual(node.left);
    await preorderVisual(node.right);
} 
async function inorderVisual(node){
    if (!node) return;
    await inorderVisual(node.left);
    await visitNode(node);
    await inorderVisual(node.right);
}
async function postorderVisual(node){
    if (!node) return;
    await postorderVisual(node.left);
    await postorderVisual(node.right);
    await visitNode(node);
}
/*--------------BINARY TREE LOGIC-----------*/
function renderTree(){
    const container = document.getElementById("treeContainer");
    container.innerHTML = "";
    if (!root) return;
    container.appendChild(createTreeNode(root));
}
function createTreeNode(node){
    if (!node) return null;
    const treeWrapper = document.createElement("div");
    treeWrapper.className = "tree-wrapper";
    const nodeDiv = document.createElement("div");
    nodeDiv.className = "tree-node";
    nodeDiv.textContent = node.value;
    treeWrapper.appendChild(nodeDiv);

    if (node.left || node.right){
        const childrenDiv = document.createElement("div");
        childrenDiv.className = "tree-children";
        // if (node.left) {
        //     const leftWrap = document.createElement("div");
        //     leftWrap.className = "tree-child left";
        //     leftWrap.appendChild(createTreeNode(node.left));
        //     childrenDiv.appendChild(leftWrap);
        // }
        // if (node.right) {
        //     const rightWrap = document.createElement("div");
        //     rightWrap.className = "tree-child right";
        //     rightWrap.appendChild(createTreeNode(node.right));
        //     childrenDiv.appendChild(rightWrap);
        // }
        // treeWrapper.appendChild(childrenDiv);

        const leftChild = createTreeNode(node.left);
        const rightChild = createTreeNode(node.right);
        if (leftChild){
            childrenDiv.appendChild(leftChild);
        }
        if (rightChild){
            childrenDiv.appendChild(rightChild);
        }
        treeWrapper.appendChild(childrenDiv);
    }
    return treeWrapper;
}
function insertBST(curr, newNode){
    if (newNode.value < curr.value){
        if (!curr.left){
            curr.left = newNode;
        }else{
            insertBST(curr.left, newNode);
        }
    }
    else if (newNode.value > curr.value){
        if (!curr.right){
            curr.right = newNode;
        }else{
            insertBST(curr.right, newNode);
        }
    }
    else{
        showBTMessage("Duplicate values are not permitted!");
    }
}

async function visitNode(node) {
    const nodes = document.querySelectorAll(".tree-node");
    nodes.forEach(n => {
        if (Number(n.textContent) === node.value){
            n.classList.add("traversing");
            showBTMessage("Traversing the BST");
            n.scrollIntoView({
                behavior: "smooth", block: "center", inline: "center"
            });
        }
    });
    await sleep(700);
    nodes.forEach( n => {
        n.classList.remove("traversing");
    });
}
function setBSTControl(disabled) {
  document.querySelectorAll("button").forEach(btn => {
    btn.disabled = disabled;
    btn.style.opacity = disabled ? "0.5" : "1";
  });
}


/* ======================================
        GRAPH VISUALIZER
====================================== */

const graphData = new Map();
let graphTraversalRunning = false;
let graphTraversalId = 0;

const graphCanvas = document.getElementById("graphCanvas");
const graphMessage = document.getElementById("graphMessage");
const graphOutput = document.getElementById("graphOutput");

graphOutput.classList.add("graph-output");

let graphMessageTimer;

function showGraphMessage(message) {
    clearTimeout(graphMessageTimer);
    graphMessage.textContent = message;
    graphMessageTimer = setTimeout(() => {
        graphMessage.textContent = "";
    }, 3000);
}

// ADD VERTEX
document.getElementById("addVertex").addEventListener("click", () => {
    if (graphTraversalRunning) {
        showGraphMessage("Wait for the traversal to finish.");
        return;
    }
    const vertex = document.getElementById("vertexValue").value.trim();

    if (!vertex) {
        showGraphMessage("Enter a vertex name.");
        return;
    }

    if (graphData.has(vertex)) {
        showGraphMessage("This vertex already exists.");
        return;
    }

    graphData.set(vertex, new Set());

    renderGraph();
    showGraphMessage(`Vertex ${vertex} added.`);

    document.getElementById("vertexValue").value = "";
});

// REMOVE VERTEX
document.getElementById("removeVertex").addEventListener("click", () => {
    if (graphTraversalRunning) {
        showGraphMessage("Wait for the traversal to finish.");
        return;
    }
    const vertex = document.getElementById("vertexValue").value.trim();

    if (!graphData.has(vertex)) {
        showGraphMessage("Vertex not found.");
        return;
    }

    graphData.delete(vertex);

    // Remove all edges connected to this vertex
    graphData.forEach(neighbours => {
        neighbours.delete(vertex);
    });

    renderGraph();
    showGraphMessage(`Vertex ${vertex} removed.`);

    document.getElementById("vertexValue").value = "";
});

// ADD EDGE
document.getElementById("addEdge").addEventListener("click", () => {
    if (graphTraversalRunning) {
        showGraphMessage("Wait for the traversal to finish.");
        return;
    }
    const from = document.getElementById("edgeFrom").value.trim();
    const to = document.getElementById("edgeTo").value.trim();

    if (!from || !to) {
        showGraphMessage("Enter both vertices.");
        return;
    }

    if (!graphData.has(from) || !graphData.has(to)) {
        showGraphMessage("Both vertices must exist first.");
        return;
    }

    if (from === to) {
        showGraphMessage("A vertex cannot connect to itself.");
        return;
    }

    if (graphData.get(from).has(to)) {
        showGraphMessage("This edge already exists.");
        return;
    }

    // Undirected edge
    graphData.get(from).add(to);
    graphData.get(to).add(from);

    renderGraph();
    showGraphMessage(`Edge added between ${from} and ${to}.`);

    document.getElementById("edgeFrom").value = "";
    document.getElementById("edgeTo").value = "";
});

// REMOVE EDGE
document.getElementById("removeEdge").addEventListener("click", () => {
    if (graphTraversalRunning) {
        showGraphMessage("Wait for the traversal to finish.");
        return;
    }
    const from = document.getElementById("edgeFrom").value.trim();
    const to = document.getElementById("edgeTo").value.trim();

    if (!graphData.has(from) || !graphData.has(to)) {
        showGraphMessage("Both vertices must exist.");
        return;
    }

    if (!graphData.get(from).has(to)) {
        showGraphMessage("Edge not found.");
        return;
    }

    graphData.get(from).delete(to);
    graphData.get(to).delete(from);

    renderGraph();
    showGraphMessage(`Edge between ${from} and ${to} removed.`);
});

// RENDER GRAPH
function renderGraph() {
    graphCanvas.innerHTML = "";
    if (graphData.size === 0) {
        return;
    }

    // if (graphData.size === 0) {
    //     const hint = document.createElement("p");
    //     hint.className = "empty-hint";
    //     hint.textContent = "Your graph will appear here.";
    //     graphCanvas.appendChild(hint);
    //     return;
    // }

    const vertices = [...graphData.keys()];
    const width = graphCanvas.clientWidth || 600;
    const height = graphCanvas.clientHeight || 340;

    const centerX = width / 2;
    const centerY = height / 2;

    const radius = Math.max(
        60,
        Math.min(width, height) * 0.34
    );

    const positions = {};

    vertices.forEach((vertex, index) => {
        const angle =
            (2 * Math.PI * index) / vertices.length - Math.PI / 2;

        positions[vertex] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });

    // SVG layer for edges
    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    vertices.forEach(from => {
        graphData.get(from).forEach(to => {
            // Draw each undirected edge only once
            if (vertices.indexOf(from) >= vertices.indexOf(to)) return;

            const line = document.createElementNS(svgNS, "line");

            line.setAttribute("x1", positions[from].x);
            line.setAttribute("y1", positions[from].y);
            line.setAttribute("x2", positions[to].x);
            line.setAttribute("y2", positions[to].y);
            line.setAttribute("class", "graph-edge");

            svg.appendChild(line);
        });
    });

    graphCanvas.appendChild(svg);

    // Draw vertices
    vertices.forEach(vertex => {
        const node = document.createElement("div");

        node.className = "graph-node";
        node.textContent = vertex;

        node.style.left = `${positions[vertex].x - 24}px`;
        node.style.top = `${positions[vertex].y - 24}px`;

        node.dataset.vertex = vertex;

        graphCanvas.appendChild(node);
    });
}

// RESET NODE HIGHLIGHTS
function resetGraphHighlights() {
    graphCanvas.querySelectorAll(".graph-node").forEach(node => {
        node.classList.remove("visited");
    });
}

// TRAVERSAL ANIMATION
function graphPause(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function animateGraphTraversal(order, algorithm) {
    if (graphTraversalRunning) return;

    graphTraversalRunning = true;
    const traversalId = ++graphTraversalId;
    const bfsButton = document.getElementById("bfsBtn");
    const dfsButton = document.getElementById("dfsBtn");
    bfsButton.disabled = true;
    dfsButton.disabled = true;

    try {
        resetGraphHighlights();
        graphOutput.textContent = `${algorithm} traversal: ${order.join(" → ")}`;

        for (const vertex of order) {
            if (traversalId !== graphTraversalId) return;

            const node = [...graphCanvas.querySelectorAll(".graph-node")]
                .find(element => element.dataset.vertex === vertex);
            if (node) node.classList.add("visited");

            await graphPause(650);
        }

        if (traversalId === graphTraversalId) {
            showGraphMessage(`${algorithm} traversal completed.`);
        }
    } finally {
        if (traversalId === graphTraversalId) {
            graphTraversalRunning = false;
            bfsButton.disabled = false;
            dfsButton.disabled = false;
        }
    }
}

// BFS
function getBFSOrder() {
    const visited = new Set();
    const order = [];

    for (const start of graphData.keys()) {
        if (visited.has(start)) continue;

        const queue = [start];
        visited.add(start);

        while (queue.length > 0) {
            const current = queue.shift();
            order.push(current);

            graphData.get(current).forEach(neighbour => {
                if (!visited.has(neighbour)) {
                    visited.add(neighbour);
                    queue.push(neighbour);
                }
            });
        }
    }

    return order;
}

document.getElementById("bfsBtn").addEventListener("click", async () => {
    if (graphData.size === 0) {
        showGraphMessage("Add vertices before running BFS.");
        return;
    }

    const order = getBFSOrder();
    await animateGraphTraversal(order, "BFS");
});

// DFS
function getDFSOrder() {
    const visited = new Set();
    const order = [];

    function dfs(vertex) {
        visited.add(vertex);
        order.push(vertex);

        graphData.get(vertex).forEach(neighbour => {
            if (!visited.has(neighbour)) {
                dfs(neighbour);
            }
        });
    }

    // Visit disconnected components too
    for (const vertex of graphData.keys()) {
        if (!visited.has(vertex)) {
            dfs(vertex);
        }
    }

    return order;
}

document.getElementById("dfsBtn").addEventListener("click", async () => {
    if (graphData.size === 0) {
        showGraphMessage("Add vertices before running DFS.");
        return;
    }

    const order = getDFSOrder();
    await animateGraphTraversal(order, "DFS");
});

// CLEAR GRAPH
function clearGraph() {
    graphTraversalId++;
    graphTraversalRunning = false;
    document.getElementById("bfsBtn").disabled = false;
    document.getElementById("dfsBtn").disabled = false;

    graphData.clear();
    renderGraph();
    graphOutput.textContent = "";
    showGraphMessage("Graph cleared.");
}

renderGraph();

// Keep the graph layout responsive
window.addEventListener("resize", renderGraph);


/* :-----NOTE-----: 
async -> gives the permission to await for another work/function to be complete in order to proceed
await -> actually waits
promise -> something that finishes later
*/


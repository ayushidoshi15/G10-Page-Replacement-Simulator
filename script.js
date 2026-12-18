
/* ==========================================
   1. GET HTML ELEMENTS
========================================== */

const referenceInput = document.getElementById("referenceString");
const frameInput = document.getElementById("frameCount");
const algorithmInput = document.getElementById("algorithm");

const runButton = document.getElementById("runButton");
const nextButton = document.getElementById("nextButton");
const resetButton = document.getElementById("resetButton");
const sampleButton = document.getElementById("sampleButton");

const message = document.getElementById("message");
const memoryDisplay = document.getElementById("memoryDisplay");
const currentStatus = document.getElementById("currentStatus");

const tableBody = document.getElementById("simulationTableBody");
const stepCounter = document.getElementById("stepCounter");

const hitsDisplay = document.getElementById("hits");
const faultsDisplay = document.getElementById("faults");
const totalReferencesDisplay = document.getElementById("totalReferences");
const hitRatioDisplay = document.getElementById("hitRatio");
const faultRatioDisplay = document.getElementById("faultRatio");

const overviewSteps = document.getElementById("overviewSteps");
const overviewHits = document.getElementById("overviewHits");
const overviewFaults = document.getElementById("overviewFaults");

const comparisonContent = document.getElementById("comparisonContent");


/* ==========================================
   2. SIMULATION VARIABLES
========================================== */

let simulationSteps = [];
let currentStep = -1;
let currentAlgorithm = "";
let currentPages = [];
let currentFrameCount = 0;


/* ==========================================
   3. INPUT VALIDATION
========================================== */

function getInputData() {

    const referenceString = referenceInput.value.trim();

    const frameCount = Number(frameInput.value);

    const algorithm = algorithmInput.value;

    if (referenceString === "") {
        throw new Error("Please enter a page reference string.");
    }

    const parts = referenceString.split(",");

    const pages = parts.map(part => part.trim());

    if (pages.some(page => page === "" || !/^\d+$/.test(page))) {
        throw new Error(
            "Enter valid page numbers separated by commas."
        );
    }

    if (!Number.isInteger(frameCount) ||
        frameCount < 1 ||
        frameCount > 10) {

        throw new Error(
            "Number of frames must be between 1 and 10."
        );
    }

    return {
        pages: pages.map(Number),
        frameCount,
        algorithm
    };
}


/* ==========================================
   4. FIFO ALGORITHM
   First In First Out
========================================== */

function runFIFO(pages, frameCount) {

    const frames = Array(frameCount).fill(null);

    const steps = [];

    let pointer = 0;

    let hits = 0;
    let faults = 0;

    pages.forEach((page, index) => {

        let status = "";
        let replaced = null;

        // Check whether page already exists
        if (frames.includes(page)) {

            status = "Hit";
            hits++;

        }

        else {

            status = "Fault";
            faults++;

            // Find an empty frame first
            const emptyIndex = frames.indexOf(null);

            if (emptyIndex !== -1) {

                frames[emptyIndex] = page;

            }

            else {

                // Replace the oldest loaded page
                replaced = frames[pointer];

                frames[pointer] = page;

                pointer = (pointer + 1) % frameCount;

            }

        }


        // Save current simulation step
        steps.push({

            step: index + 1,

            page: page,

            frames: [...frames],

            status: status,

            replaced: replaced,

            hits: hits,

            faults: faults

        });

    });


    return steps;

}


/* ==========================================
   5. LRU ALGORITHM
   Least Recently Used
========================================== */

function runLRU(pages, frameCount) {

    const frames = Array(frameCount).fill(null);

    const lastUsed = new Map();

    const steps = [];

    let hits = 0;
    let faults = 0;


    pages.forEach((page, index) => {

        let status = "";
        let replaced = null;

        // Check whether page already exists
        if (frames.includes(page)) {

            status = "Hit";
            hits++;

        }

        else {

            status = "Fault";
            faults++;

            const emptyIndex = frames.indexOf(null);

            if (emptyIndex !== -1) {

                frames[emptyIndex] = page;

            }

            else {

                // Find the page used least recently
                let leastRecentPage = frames[0];

                for (let i = 1; i < frames.length; i++) {

                    if (
                        lastUsed.get(frames[i]) <
                        lastUsed.get(leastRecentPage)
                    ) {

                        leastRecentPage = frames[i];

                    }

                }

                // Replace least recently used page
                replaced = leastRecentPage;

                const victimIndex = frames.indexOf(leastRecentPage);

                frames[victimIndex] = page;

            }

        }


        // Update last used time
        lastUsed.set(page, index);


        steps.push({

            step: index + 1,

            page: page,

            frames: [...frames],

            status: status,

            replaced: replaced,

            hits: hits,

            faults: faults

        });

    });


    return steps;

}


/* ==========================================
   6. OPTIMAL ALGORITHM
========================================== */

function runOptimal(pages, frameCount) {

    const frames = Array(frameCount).fill(null);

    const steps = [];

    let hits = 0;
    let faults = 0;


    pages.forEach((page, index) => {

        let status = "";
        let replaced = null;

        // Check whether page already exists
        if (frames.includes(page)) {

            status = "Hit";
            hits++;

        }

        else {

            status = "Fault";
            faults++;

            const emptyIndex = frames.indexOf(null);

            if (emptyIndex !== -1) {

                frames[emptyIndex] = page;

            }

            else {

                let farthestPosition = -1;

                let victimIndex = 0;


                // Check future page references
                for (let i = 0; i < frames.length; i++) {

                    const nextPosition = pages.indexOf(
                        frames[i],
                        index + 1
                    );


                    // If page will never be used again
                    if (nextPosition === -1) {

                        victimIndex = i;
                        break;

                    }


                    // Find page used farthest in future
                    if (nextPosition > farthestPosition) {

                        farthestPosition = nextPosition;

                        victimIndex = i;

                    }

                }


                replaced = frames[victimIndex];

                frames[victimIndex] = page;

            }

        }


        steps.push({

            step: index + 1,

            page: page,

            frames: [...frames],

            status: status,

            replaced: replaced,

            hits: hits,

            faults: faults

        });

    });


    return steps;

}


/* ==========================================
   7. SELECT ALGORITHM
========================================== */

function executeAlgorithm(pages, frameCount, algorithm) {

    if (algorithm === "FIFO") {

        return runFIFO(pages, frameCount);

    }

    if (algorithm === "LRU") {

        return runLRU(pages, frameCount);

    }

    if (algorithm === "Optimal") {

        return runOptimal(pages, frameCount);

    }

}


/* ==========================================
   8. PREPARE SIMULATION
========================================== */

function prepareSimulation() {

    try {

        const data = getInputData();

        currentPages = data.pages;

        currentFrameCount = data.frameCount;

        currentAlgorithm = data.algorithm;


        // Generate all simulation steps
        simulationSteps = executeAlgorithm(
            currentPages,
            currentFrameCount,
            currentAlgorithm
        );


        currentStep = -1;


        // Clear previous output
        memoryDisplay.innerHTML = `
            <p class="empty-state">
                Simulation prepared. Click Next Step or Run All.
            </p>
        `;

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-table">
                    Ready to execute simulation.
                </td>
            </tr>
        `;


        message.style.color = "#4ade80";

        message.textContent =
            currentAlgorithm + " simulation prepared successfully.";


        nextButton.disabled = false;

        renderResults();

        renderComparison();

        return true;

    }

    catch (error) {

        message.style.color = "#f87171";

        message.textContent = error.message;

        return false;

    }

}


/* ==========================================
   9. NEXT STEP
========================================== */

function nextStep() {

    // Prepare simulation if not already prepared
    if (simulationSteps.length === 0) {

        const prepared = prepareSimulation();

        if (!prepared) return;

    }


    // Check whether simulation is complete
    if (currentStep >= simulationSteps.length - 1) {

        message.textContent = "Simulation completed.";

        message.style.color = "#4ade80";

        return;

    }


    currentStep++;

    renderCurrentStep();

    renderResults();

}


/* ==========================================
   10. RENDER MEMORY FRAMES
========================================== */

function renderMemoryFrames(step) {

    memoryDisplay.innerHTML = "";


    step.frames.forEach((page, index) => {

        const frame = document.createElement("div");

        frame.className = "frame-box";


        if (page === null) {

            frame.classList.add("empty-frame");

        }

        else if (step.status === "Hit") {

            frame.classList.add("hit-frame");

        }

        else if (step.status === "Fault") {

            frame.classList.add("fault-frame");

        }


        frame.innerHTML = `

            <span class="frame-label">
                FRAME ${index + 1}
            </span>

            <span class="frame-value">
                ${page === null ? "-" : page}
            </span>

        `;


        memoryDisplay.appendChild(frame);

    });

}


/* ==========================================
   11. RENDER CURRENT STEP
========================================== */

function renderCurrentStep() {

    const step = simulationSteps[currentStep];

    if (!step) return;


    // Display memory frames
    renderMemoryFrames(step);


    // Display current status
    currentStatus.className = "current-status";

    if (step.status === "Hit") {

        currentStatus.classList.add("hit-message");

        currentStatus.textContent =
            "PAGE HIT: Page " + step.page +
            " is already present in memory.";

    }

    else {

        currentStatus.classList.add("fault-message");

        let text =
            "PAGE FAULT: Page " + step.page +
            " was loaded into memory.";

        if (step.replaced !== null) {

            text += " Replaced page: " + step.replaced;

        }

        currentStatus.textContent = text;

    }


    // Update step counter
    stepCounter.textContent =
        "STEP " + String(step.step).padStart(2, "0") +
        " / " + String(simulationSteps.length).padStart(2, "0");


    // Render execution table
    renderTable();


    // Update overview
    overviewSteps.textContent = String(currentStep + 1).padStart(2, "0");

    overviewHits.textContent = String(step.hits).padStart(2, "0");

    overviewFaults.textContent = String(step.faults).padStart(2, "0");


    message.style.color = "#4ade80";

    message.textContent =
        "Step " + step.step + " of " + simulationSteps.length +
        " completed using " + currentAlgorithm + ".";

}


/* ==========================================
   12. RENDER SIMULATION TABLE
========================================== */

function renderTable() {

    tableBody.innerHTML = "";


    simulationSteps.slice(0, currentStep + 1).forEach((step, index) => {

        const row = document.createElement("tr");

        if (index === currentStep) {

            row.classList.add("current-row");

        }


        const frameValues = step.frames.map(frame => {

            return frame === null ? "-" : frame;

        }).join(" | ");


        row.innerHTML = `

            <td>${step.step}</td>

            <td>${step.page}</td>

            <td>${frameValues}</td>

            <td class="${
                step.status === "Hit"
                    ? "status-hit"
                    : "status-fault"
            }">

                ${step.status}

            </td>

            <td>
                ${step.replaced === null ? "-" : step.replaced}
            </td>

        `;


        tableBody.appendChild(row);

    });

}


/* ==========================================
   13. UPDATE RESULT STATISTICS
========================================== */

function renderResults() {

    if (currentStep < 0) {

        totalReferencesDisplay.textContent = "0";

        hitsDisplay.textContent = "0";

        faultsDisplay.textContent = "0";

        hitRatioDisplay.textContent = "0%";

        faultRatioDisplay.textContent = "0%";

        overviewSteps.textContent = "00";

        overviewHits.textContent = "00";

        overviewFaults.textContent = "00";

        return;

    }


    const step = simulationSteps[currentStep];

    const total = currentStep + 1;

    const hits = step.hits;

    const faults = step.faults;


    const hitRatio = (hits / total) * 100;

    const faultRatio = (faults / total) * 100;


    totalReferencesDisplay.textContent = total;

    hitsDisplay.textContent = hits;

    faultsDisplay.textContent = faults;

    hitRatioDisplay.textContent = hitRatio.toFixed(2) + "%";

    faultRatioDisplay.textContent = faultRatio.toFixed(2) + "%";

}


/* ==========================================
   14. COMPARE ALL THREE ALGORITHMS
========================================== */

function renderComparison() {

    if (currentPages.length === 0) return;


    const results = [

        {
            name: "FIFO",
            faults: runFIFO(
                currentPages,
                currentFrameCount
            ).slice(-1)[0].faults,
            className: "fifo-bar"
        },

        {
            name: "LRU",
            faults: runLRU(
                currentPages,
                currentFrameCount
            ).slice(-1)[0].faults,
            className: "lru-bar"
        },

        {
            name: "Optimal",
            faults: runOptimal(
                currentPages,
                currentFrameCount
            ).slice(-1)[0].faults,
            className: "optimal-bar"
        }

    ];


    const minimumFaults = Math.min(
        ...results.map(result => result.faults)
    );

    const maximumFaults = Math.max(
        ...results.map(result => result.faults)
    );


    let comparisonHTML = `
        <div class="comparison-list">
    `;


    results.forEach(result => {

        const width = maximumFaults === 0
            ? 0
            : (result.faults / maximumFaults) * 100;


        comparisonHTML += `

            <div class="comparison-item">

                <div class="comparison-name">
                    ${result.name}
                </div>

                <div class="comparison-track">

                    <div
                        class="comparison-bar ${result.className}"
                        style="width: ${width}%">
                    </div>

                </div>

                <div class="comparison-count">
                    ${result.faults}
                </div>

            </div>

        `;

    });


    comparisonHTML += `</div>`;


    const winners = results
        .filter(result => result.faults === minimumFaults)
        .map(result => result.name);


    comparisonHTML += `

        <div class="comparison-winner">

            <strong>Best result:</strong>

            ${winners.join(", ")} with
            ${minimumFaults} page fault(s).

            <br>

            <span>
                The comparison uses the same reference string
                and frame count for all three algorithms.
            </span>

        </div>

    `;


    comparisonContent.innerHTML = comparisonHTML;

}


/* ==========================================
   15. RUN ALL STEPS
========================================== */

function runAll() {

    const prepared = prepareSimulation();

    if (!prepared) return;


    // Move to the final simulation step
    currentStep = simulationSteps.length - 1;


    renderCurrentStep();

    renderResults();


    message.style.color = "#4ade80";

    message.textContent =
        currentAlgorithm + " simulation completed successfully.";

}


/* ==========================================
   16. RESET SIMULATION
========================================== */

function resetSimulation() {

    simulationSteps = [];

    currentStep = -1;

    currentPages = [];

    currentFrameCount = 0;

    currentAlgorithm = "";


    referenceInput.value = "";

    frameInput.value = 3;

    algorithmInput.value = "FIFO";


    memoryDisplay.innerHTML = `

        <p class="empty-state">
            Your memory frames will appear here
            after running the simulation.
        </p>

    `;


    tableBody.innerHTML = `

        <tr>
            <td colspan="5" class="empty-table">
                No simulation data available.
            </td>
        </tr>

    `;


    currentStatus.className = "current-status";

    currentStatus.textContent = "Waiting for simulation...";


    stepCounter.textContent = "STEP 00 / 00";


    comparisonContent.innerHTML = `

        <p class="empty-state">
            Run a simulation to view the comparison.
        </p>

    `;


    message.textContent = "";

    nextButton.disabled = false;


    renderResults();

}


/* ==========================================
   17. LOAD SAMPLE DATA
========================================== */

function loadSample() {

    referenceInput.value =
        "1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5";

    frameInput.value = 3;

    algorithmInput.value = "FIFO";


    message.style.color = "#60a5fa";

    message.textContent =
        "Sample data loaded. Click Run All or Next Step.";

}


/* ==========================================
   18. BUTTON EVENT LISTENERS
========================================== */

runButton.addEventListener("click", runAll);

nextButton.addEventListener("click", nextStep);

resetButton.addEventListener("click", resetSimulation);

sampleButton.addEventListener("click", loadSample);


/* ==========================================
   19. INITIAL PAGE STATE
========================================== */

renderResults();

nextButton.disabled = false;

console.log(
    "Page Replacement Simulator loaded successfully."
);

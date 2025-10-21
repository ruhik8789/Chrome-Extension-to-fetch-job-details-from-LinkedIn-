

document.getElementById("saveJob").addEventListener("click", async () => {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractJobDetails
    }, async (injectionResults) => {
        if (injectionResults && injectionResults[0].result) {
            let job = await injectionResults[0].result;

            // Save locally in Chrome storage
            chrome.storage.local.get({ jobs: [] }, (data) => {
                let jobs = data.jobs;
                jobs.push(job);
                chrome.storage.local.set({ jobs }, () => {
                    document.getElementById("status").innerText = "Job saved locally!";
                    renderJobs(jobs);
                });
            });

            
        }
    });
});

function renderJobs(jobs) {
    const list = document.getElementById("jobList");
    list.innerHTML = "";
    // if (jobs.length > 2) {
    //     jobs = 0;
    //     return;
    // }
    jobs.forEach(j => {
        let li = document.createElement("li");
        li.innerText = `${j.title} @ ${j.company} (${j.date})`;
        list.appendChild(li);
    });
}

chrome.storage.local.get({ jobs: [] }, (data) => {
    renderJobs(data.jobs);
});

function extractJobDetails() {

    return new Promise((resolve) => {
        const interval = setInterval(() => {
            const titleDiv = document.querySelector(".job-details-jobs-unified-top-card__job-title");
            const titleHeader = titleDiv.querySelector("h1");
            const titleAnchor = titleHeader.querySelector("a");
            const title = titleAnchor ? titleAnchor.innerText.trim() : null;
            const companyDiv = document.querySelector(".job-details-jobs-unified-top-card__company-name");
            const company = companyDiv ? (companyDiv.querySelector("a")?.innerText.trim() || "Unknown Company") : "Unknown Company";
            if (title && company) {
                clearInterval(interval);
                resolve({
                    title,
                    company,
                    url: window.location.href,
                    date: new Date().toLocaleDateString()
                });
            }
        }, 500);
    });
}
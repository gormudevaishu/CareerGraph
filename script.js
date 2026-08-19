const button = document.getElementById('findJobs');
const results = document.getElementById('results');
const searchInput = document.getElementById('searchJobs');

let allJobs = [];

// Get jobs from backend
async function loadJobs() {

    results.innerHTML = '<p>Finding your best jobs...</p>';

    try {

        const response = await fetch('/api/jobs');

        if (!response.ok) {
            throw new Error('Failed to fetch jobs');
        }

        allJobs = await response.json();

        displayJobs(allJobs);

    } catch (error) {

        console.error(error);

        results.innerHTML =
            '<p>Unable to load job recommendations.</p>';
    }
}


// Display jobs
function displayJobs(jobs) {
    const skillCount = document.getElementById('skillCount');
const jobCount = document.getElementById('jobCount');
const bestMatch = document.getElementById('bestMatch');
const skillGap = document.getElementById('skillGap');

jobCount.textContent = jobs.length;

if (jobs.length > 0) {

    const best = Math.max(
        ...jobs.map(job => job.matchPercentage)
    );

    bestMatch.textContent = `${best}%`;

    const missingSkills = new Set();

    jobs.forEach(job => {
        job.missingSkills.forEach(skill => {
            missingSkills.add(skill);
        });
    });

    skillGap.textContent = missingSkills.size;
}

    results.innerHTML = '';

    if (jobs.length === 0) {

        results.innerHTML =
            '<p>No matching jobs found.</p>';

        return;
    }

    jobs.forEach(job => {

        const matching = job.matchingSkills;
        const total = job.totalRequiredSkills;

        let missingHTML = '';

        if (job.missingSkills.length > 0) {

            missingHTML = `
    <div class="missing">
        <strong>❌ Missing Skills</strong>

        <div class="missing-list">
            ${job.missingSkills.map(skill => `
                <span>${skill}</span>
            `).join('')}
        </div>

        <p class="learn-message">
            💡 Learn these skills to improve your job match.
        </p>
    </div>
`;

        } else {

            missingHTML = `
                <div class="complete">
                    ✅ You have all required skills!
                </div>
            `;
        }

        const card = document.createElement('div');

        card.className = 'job-card';

        card.innerHTML = `
            <h3>${job.job}</h3>

            <p class="company">
                🏢 ${job.company}
            </p>

            <p class="match">
                ${job.matchPercentage}% Match
            </p>

            <p>
                Skills: ${matching}/${total}
            </p>

            <div class="progress">
                <div
                    class="progress-bar"
                    style="width: ${job.matchPercentage}%">
                </div>
            </div>

            ${missingHTML}
        `;

        results.appendChild(card);
    });
}


// Find jobs button
button.addEventListener('click', loadJobs);


// Search jobs
searchInput.addEventListener('input', () => {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const filteredJobs = allJobs.filter(job => {

        return (
            job.job.toLowerCase().includes(searchText) ||
            job.company.toLowerCase().includes(searchText)
        );

    });

    displayJobs(filteredJobs);
});
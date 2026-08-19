const express = require('express');
const neo4j = require('neo4j-driver');

const app = express();
const PORT = 3000;

const URI = 'neo4j+s://1bbd58e8.databases.neo4j.io';
const USER = 'neo4j';
const PASSWORD = 'wWzFNeHVLXZtkDQV4k4IFXXZ38ZP8WN6uOOseiUyvFE';

const driver = neo4j.driver(
    URI,
    neo4j.auth.basic(USER, PASSWORD)
);

app.use(express.json());
app.use(express.static('public'));

app.get('/api/jobs', async (req, res) => {

    try {

        const result = await driver.executeQuery(
            `
            MATCH (student:Student {name: $studentName})
            MATCH (job:Job)-[:OFFERED_BY]->(company:Company)
            MATCH (job)-[:REQUIRES]->(requiredSkill:Skill)

            WITH student, job, company,
                 collect(DISTINCT requiredSkill) AS requiredSkills

            RETURN
                job.title AS Job,
                company.name AS Company,

                size([
                    skill IN requiredSkills
                    WHERE (student)-[:HAS_SKILL]->(skill)
                ]) AS MatchingSkills,

                size(requiredSkills) AS TotalRequiredSkills,

                [
                    skill IN requiredSkills
                    WHERE NOT (student)-[:HAS_SKILL]->(skill)
                    | skill.name
                ] AS MissingSkills

            ORDER BY Job
            `,
            {
                studentName: 'Vaishnavi'
            },
            {
                database: 'neo4j'
            }
        );

        const jobs = result.records.map(record => {

            const matching = record.get('MatchingSkills');
            const total = record.get('TotalRequiredSkills');
            const missing = record.get('MissingSkills');

            const matchingNumber = matching.low;
            const totalNumber = total.low;

            const percentage = Math.round(
                (matchingNumber / totalNumber) * 100
            );

            return {
                job: record.get('Job'),
                company: record.get('Company'),
                matchingSkills: matchingNumber,
                totalRequiredSkills: totalNumber,
                matchPercentage: percentage,
                missingSkills: missing
            };
        });

        res.json(jobs);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Failed to get job recommendations'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
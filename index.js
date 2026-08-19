const neo4j = require('neo4j-driver');

const URI = 'neo4j+s://1bbd58e8.databases.neo4j.io';
const USER = 'neo4j';
const PASSWORD = 'wWzFNeHVLXZtkDQV4k4IFXXZ38ZP8WN6uOOseiUyvFE';

const driver = neo4j.driver(
    URI,
    neo4j.auth.basic(USER, PASSWORD)
);

async function getJobRecommendations() {
    try {
        const result = await driver.executeQuery(
            `
         MATCH (student:Student {name: $studentName})
MATCH (job:Job)-[:OFFERED_BY]->(company:Company)

OPTIONAL MATCH (job)-[:REQUIRES]->(requiredSkill:Skill)

WITH student, job, company, collect(DISTINCT requiredSkill) AS requiredSkills

UNWIND requiredSkills AS skill

WITH student, job, company, requiredSkills, skill,
     CASE
         WHEN (student)-[:HAS_SKILL]->(skill)
         THEN 1
         ELSE 0
     END AS matched

WITH job,
     company,
     size(requiredSkills) AS totalRequiredSkills,
     sum(matched) AS matchingSkills

RETURN job.title AS Job,
       company.name AS Company,
       matchingSkills AS MatchingSkills,
       totalRequiredSkills AS TotalRequiredSkills,
       round(
           toFloat(matchingSkills) /
           totalRequiredSkills * 100
       ) AS MatchPercentage

ORDER BY MatchPercentage DESC
            `,
            {
                studentName: 'Vaishnavi'
            },
            {
                database: 'neo4j'
            }
        );

        console.log("\nJob Recommendations:\n");

        for (const record of result.records) {
            console.log(
                `Job: ${record.get('Job')}`
            );

            console.log(
                `Company: ${record.get('Company')}`
            );

            console.log(
                `Matching Skills: ${record.get('MatchingSkills')}/${record.get('TotalRequiredSkills')}`
            );

            console.log(
                `Match: ${record.get('MatchPercentage')}%`
            );

            console.log("-------------------------");
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await driver.close();
    }
}

getJobRecommendations();
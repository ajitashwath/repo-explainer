const GITHUB_API = 'https://api.github.com';

async function testGitHub() {
    try {
        console.log('Testing GitHub API connectivity...');
        const res = await fetch(`${GITHUB_API}/repos/facebook/react`, {
            headers: {
                'User-Agent': 'node.js'
            }
        });

        if (res.ok) {
            console.log('✅ GitHub API is reachable.');
            const data = await res.json();
            console.log(`Fetched repo: ${data.full_name}, Stars: ${data.stargazers_count}`);
        } else {
            console.error(`❌ GitHub API Error: ${res.status} ${res.statusText}`);
        }
    } catch (error: any) {
        console.error('❌ GitHub Fetch Failed:', error.message);
        if (error.cause) console.error('Cause:', error.cause);
    }
}

testGitHub();

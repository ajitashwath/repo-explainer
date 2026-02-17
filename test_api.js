// Native fetch is available in Node 18+

async function testExplain() {
    try {
        const response = await fetch('http://localhost:3001/api/explain', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                url: 'https://github.com/ajitashwath/callmind',
                depth: 'developer',
                force: true
            })
        });

        const data = await response.json();
        console.log('--- RESPONSE ---');
        console.log(data.explanation);
        console.log('--- END RESPONSE ---');

        if (data.explanation.includes('## Briefing') && data.explanation.includes('## Suggested Questions')) {
            console.log('SUCCESS: Components found.');
        } else {
            console.log('FAILURE: Missing components.');
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

testExplain();

// Minimal API smoke test. Set GROQ_API_KEY in server/.env to test generation.
async function testHealth() {
    const response = await fetch('http://localhost:3001/api/config');
    const data = await response.json();
    console.log(data);
}

testHealth().catch(console.error);

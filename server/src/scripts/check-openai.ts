import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function checkOpenAI() {
    try {
        console.log('🔑 Checking OpenAI API Key...');
        const models = await openai.models.list();
        console.log('✅ OpenAI Connection Successful!');
        console.log(`Found ${models.data.length} models.`);
    } catch (error: any) {
        console.error('❌ OpenAI Connection Failed:', error.message);
    }
}

checkOpenAI();

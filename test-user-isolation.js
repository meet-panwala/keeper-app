// Test script to verify user isolation
// Run this with: node test-user-isolation.js

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testUserIsolation() {
  console.log('🧪 Testing User Isolation...\n');

  try {
    // Test 1: Register two different users
    console.log('1. Registering User 1 (alice)...');
    const user1Response = await fetch(`${BASE_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice', password: 'password123' })
    });
    const user1Data = await user1Response.json();
    console.log('User 1 response:', user1Data);

    console.log('\n2. Registering User 2 (bob)...');
    const user2Response = await fetch(`${BASE_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'bob', password: 'password123' })
    });
    const user2Data = await user2Response.json();
    console.log('User 2 response:', user2Data);

    // Test 2: Login both users
    console.log('\n3. Logging in User 1 (alice)...');
    const login1Response = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice', password: 'password123' })
    });
    const login1Data = await login1Response.json();
    const token1 = login1Data.token;
    console.log('User 1 token:', token1 ? 'Received' : 'Failed');

    console.log('\n4. Logging in User 2 (bob)...');
    const login2Response = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'bob', password: 'password123' })
    });
    const login2Data = await login2Response.json();
    const token2 = login2Data.token;
    console.log('User 2 token:', token2 ? 'Received' : 'Failed');

    // Test 3: Create notes for each user
    console.log('\n5. Creating note for User 1 (alice)...');
    const note1Response = await fetch(`${BASE_URL}/api/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token1}`
      },
      body: JSON.stringify({ title: "Alice's Note", content: "This is Alice's private note" })
    });
    const note1Data = await note1Response.json();
    console.log('Note 1 created:', note1Data.title);

    console.log('\n6. Creating note for User 2 (bob)...');
    const note2Response = await fetch(`${BASE_URL}/api/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token2}`
      },
      body: JSON.stringify({ title: "Bob's Note", content: "This is Bob's private note" })
    });
    const note2Data = await note2Response.json();
    console.log('Note 2 created:', note2Data.title);

    // Test 4: Check notes for each user
    console.log('\n7. Fetching notes for User 1 (alice)...');
    const notes1Response = await fetch(`${BASE_URL}/api/notes`, {
      headers: { 'Authorization': `Bearer ${token1}` }
    });
    const notes1Data = await notes1Response.json();
    console.log('User 1 notes:', notes1Data.map(n => n.title));

    console.log('\n8. Fetching notes for User 2 (bob)...');
    const notes2Response = await fetch(`${BASE_URL}/api/notes`, {
      headers: { 'Authorization': `Bearer ${token2}` }
    });
    const notes2Data = await notes2Response.json();
    console.log('User 2 notes:', notes2Data.map(n => n.title));

    // Test 5: Check debug endpoint
    console.log('\n9. Checking all notes in database...');
    const debugResponse = await fetch(`${BASE_URL}/api/debug/notes`);
    const debugData = await debugResponse.json();
    console.log('All notes in DB:', debugData);

    // Results
    console.log('\n📊 RESULTS:');
    console.log('User 1 (alice) can see:', notes1Data.length, 'notes');
    console.log('User 2 (bob) can see:', notes2Data.length, 'notes');
    console.log('Total notes in DB:', debugData.totalNotes);

    if (notes1Data.length === 1 && notes2Data.length === 1 && debugData.totalNotes === 2) {
      console.log('✅ SUCCESS: User isolation is working correctly!');
    } else {
      console.log('❌ FAILURE: User isolation is not working properly!');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testUserIsolation();

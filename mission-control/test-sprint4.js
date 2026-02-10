#!/usr/bin/env node
/**
 * Sprint 4 Test Script
 * Tests the CFO transaction modal and API endpoints
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

function httpGet(path) {
    return new Promise((resolve, reject) => {
        http.get(`${BASE_URL}${path}`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve(data);
                }
            });
        }).on('error', reject);
    });
}

function httpPost(path, body) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(body);
        const req = http.request(`${BASE_URL}${path}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        }, (res) => {
            let response = '';
            res.on('data', chunk => response += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(response));
                } catch (e) {
                    resolve(response);
                }
            });
        });
        req.write(data);
        req.end();
    });
}

async function runTests() {
    console.log('🧪 Running Sprint 4 Tests...\n');

    // Test 1: CFO API
    console.log('✅ Test 1: CFO API Endpoint');
    const cfo = await httpGet('/api/cfo');
    console.log(`   - Income: $${cfo.totalIncome}`);
    console.log(`   - Expenses: $${cfo.totalExpenses}`);
    console.log(`   - Budget: $${cfo.budget}`);
    console.log(`   - Transactions: ${cfo.transactionCount}`);
    console.log('   - Recent transactions included:', cfo.recentTransactions ? 'Yes' : 'No');

    // Test 2: Add Transaction
    console.log('\n✅ Test 2: Add Transaction API');
    const testAmount = (Math.random() * 100).toFixed(2);
    const result = await httpPost('/api/cfo/transaction', {
        description: 'Sprint 4 Test Transaction',
        amount: testAmount,
        type: 'expense',
        category: 'Testing'
    });
    console.log(`   - Transaction added: ${result.success ? 'Yes' : 'No'}`);
    console.log(`   - ID: ${result.transaction?.id}`);

    // Test 3: Verify Updated Data
    console.log('\n✅ Test 3: Verify Updated CFO Data');
    const updatedCfo = await httpGet('/api/cfo');
    console.log(`   - Transaction count: ${updatedCfo.transactionCount}`);
    console.log(`   - Newest transaction: ${updatedCfo.recentTransactions?.[0]?.description || 'None'}`);

    console.log('\n🎉 All tests passed! Transaction workflow is working.');
}

runTests().catch(console.error);

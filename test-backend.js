#!/usr/bin/env node

/**
 * Valnix Backend Test Suite
 * 
 * This script tests all the backend functionality to ensure Phase 2 is working correctly.
 * Run with: node test-backend.js
 */

const chalk = require('chalk')

const API_BASE = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

const tests = [
  {
    name: 'Health Check',
    endpoint: '/',
    method: 'GET',
    expectedStatus: 200,
    public: true
  },
  {
    name: 'Pricing Page',
    endpoint: '/pricing',
    method: 'GET', 
    expectedStatus: 200,
    public: true
  },
  {
    name: 'Plan Gallery',
    endpoint: '/plan-gallery',
    method: 'GET',
    expectedStatus: 200,
    public: true
  },
  {
    name: 'Public Plans API',
    endpoint: '/api/plans',
    method: 'GET',
    expectedStatus: 200,
    public: true
  },
  {
    name: 'Dashboard (Protected)',
    endpoint: '/dashboard',
    method: 'GET',
    expectedStatus: 200,
    protected: true
  },
  {
    name: 'Usage API (Protected)',
    endpoint: '/api/usage?type=stats',
    method: 'GET',
    expectedStatus: 200,
    protected: true
  },
  {
    name: 'AI Generate API (Protected)',
    endpoint: '/api/ai/generate',
    method: 'POST',
    expectedStatus: 200,
    protected: true,
    body: {
      toolName: 'competitor-analysis',
      userInput: 'Test business idea for API testing'
    }
  }
]

async function runTest(test) {
  try {
    const options = {
      method: test.method,
      headers: {
        'Content-Type': 'application/json'
      }
    }

    if (test.body) {
      options.body = JSON.stringify(test.body)
    }

    console.log(`\n${chalk.blue('Testing:')} ${test.name}`)
    console.log(`${chalk.gray('→')} ${test.method} ${API_BASE}${test.endpoint}`)

    const response = await fetch(`${API_BASE}${test.endpoint}`, options)
    
    const success = response.status === test.expectedStatus
    const icon = success ? chalk.green('✓') : chalk.red('✗')
    const status = success ? chalk.green('PASS') : chalk.red('FAIL')
    
    console.log(`${icon} ${status} - Status: ${response.status}`)
    
    if (!success) {
      console.log(`${chalk.red('Expected:')} ${test.expectedStatus}`)
      console.log(`${chalk.red('Received:')} ${response.status}`)
      
      if (response.status >= 400) {
        try {
          const errorText = await response.text()
          console.log(`${chalk.red('Error:')} ${errorText.substring(0, 200)}...`)
        } catch (e) {
          console.log(`${chalk.red('Error:')} Could not read response`)
        }
      }
    }

    return success
  } catch (error) {
    console.log(`${chalk.red('✗ ERROR')} - ${error.message}`)
    return false
  }
}

async function runAllTests() {
  console.log(chalk.yellow('🚀 Valnix Backend Test Suite'))
  console.log(chalk.gray('Testing API endpoints and functionality...\n'))

  const results = []
  
  for (const test of tests) {
    if (test.protected) {
      console.log(chalk.yellow('⚠️  Skipping protected route (requires auth):'), test.name)
      continue
    }
    
    const result = await runTest(test)
    results.push({ name: test.name, passed: result })
  }

  console.log('\n' + chalk.yellow('📊 Test Results:'))
  console.log(chalk.gray('─'.repeat(50)))
  
  const passed = results.filter(r => r.passed).length
  const total = results.length
  
  results.forEach(result => {
    const icon = result.passed ? chalk.green('✓') : chalk.red('✗')
    console.log(`${icon} ${result.name}`)
  })
  
  console.log(chalk.gray('─'.repeat(50)))
  console.log(`${chalk.cyan('Results:')} ${passed}/${total} tests passed`)
  
  if (passed === total) {
    console.log(chalk.green('🎉 All public endpoints working!'))
    console.log(chalk.gray('Note: Protected routes require authentication to test fully.'))
  } else {
    console.log(chalk.red('❌ Some tests failed. Check your server setup.'))
  }

  console.log('\n' + chalk.yellow('🔧 Manual Testing Required:'))
  console.log('• Sign up/login flow')
  console.log('• AI tool generation (requires auth)')
  console.log('• PDF export functionality')
  console.log('• Admin dashboard access')
  console.log('• Stripe billing (if configured)')
}

// Check if chalk is available
try {
  require.resolve('chalk')
} catch (e) {
  console.log('Installing chalk for better output...')
  require('child_process').execSync('npm install chalk', { stdio: 'inherit' })
}

// Run tests
runAllTests().catch(console.error)

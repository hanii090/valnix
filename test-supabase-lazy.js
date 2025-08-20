// Simple test to verify lazy loading is working
console.log("Testing Supabase lazy loading...")

// Simulate missing environment variables
delete process.env.NEXT_PUBLIC_SUPABASE_URL
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

try {
  // Import the module - this should NOT throw an error now
  const supabaseModule = require('./src/lib/supabase.ts')
  console.log("✅ Module import successful - no immediate execution")
  
  // Now try to access the supabase client - this SHOULD throw an error
  try {
    supabaseModule.supabase.from('test')
    console.log("❌ Should have thrown an error when accessing client without env vars")
  } catch (error) {
    if (error.message.includes('Supabase configuration is missing')) {
      console.log("✅ Lazy loading working - error thrown only on access")
    } else {
      console.log("❌ Unexpected error:", error.message)
    }
  }
  
} catch (error) {
  console.log("❌ Module failed to import:", error.message)
}
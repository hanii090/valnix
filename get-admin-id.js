// Use this script to get your Clerk User ID for admin setup
// Run this in your browser console when logged into your app

console.log('=== VALNIX ADMIN SETUP ===')
console.log('Your Clerk User ID:', 'Check the __session cookie or user object')
console.log('Copy this ID to update admin access in:')
console.log('- src/app/admin/page.tsx')
console.log('- src/app/admin/users/page.tsx') 
console.log('- src/app/admin/plans/page.tsx')
console.log('- src/app/admin/logs/page.tsx')

// If using Clerk's useUser hook:
// const { user } = useUser()
// console.log('User ID:', user?.id)

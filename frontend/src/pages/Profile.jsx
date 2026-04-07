import Card from '../components/Card'
import Button from '../components/Button'

export default function Profile() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">My Profile</h1>

      <Card>
        <h2 className="text-2xl font-bold mb-6">User Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
            <input 
              type="text" 
              defaultValue="John Doe"
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input 
              type="email" 
              defaultValue="john@example.com"
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            <input 
              type="tel" 
              defaultValue="+1 (555) 123-4567"
              className="w-full px-4 py-2 border border-secondary rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary bg-light-beige"
              disabled
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold mb-4">Account Actions</h2>
        <div className="flex gap-4">
          <Button variant="secondary">Edit Profile</Button>
          <Button variant="outline">Change Password</Button>
          <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
            Logout
          </Button>
        </div>
      </Card>
    </div>
  )
}

import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'

// Pages
import Home from '@/pages/Home.tsx'
import About from '@/pages/About'
import Privacy from '@/pages/Privacy'
import Profile from '@/pages/Profile'
import ViewProfile from '@/pages/ViewProfile'
import SignIn from '@/pages/SignIn'
import SignUp from '@/pages/SignUp'
import UserProfile from '@/pages/UserProfile.tsx'
import NotFound from '@/pages/NotFound.tsx'

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/about' element={<About />} />
          <Route path='/privacy' element={<Privacy />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/view-profile' element={<ViewProfile />} />
          <Route path='/sign-in' element={<SignIn />} />
          <Route path='/sign-up' element={<SignUp />} />
          <Route path='/u/:slug' element={<UserProfile />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
        <Toaster />
      </ThemeProvider>
    </AuthProvider>
  )
}

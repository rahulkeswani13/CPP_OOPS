import { Route, Routes } from 'react-router-dom'
import Index from '../screens/Index'
import TopicPage from '../screens/TopicPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/t/:slug" element={<TopicPage />} />
    </Routes>
  )
}

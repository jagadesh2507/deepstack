import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { Technologies } from './pages/Technologies'
import { Browse } from './pages/Browse'
import { QuestionPage } from './pages/QuestionPage'
import { NotFound } from './pages/NotFound'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/technologies" element={<Technologies />} />
        <Route path="/browse" element={<Browse mode="all" />} />
        <Route path="/category/:categoryId" element={<Browse mode="category" />} />
        <Route path="/category/:categoryId/topic/:topicId" element={<Browse mode="topic" />} />
        <Route path="/question/:questionId" element={<QuestionPage />} />
        <Route path="/bookmarks" element={<Browse mode="bookmarks" />} />
        <Route path="/completed" element={<Browse mode="completed" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

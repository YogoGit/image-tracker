import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import ImageListPage from './components/ImageListPage'
import ImageDetailPage from './components/ImageDetailPage'

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<ImageListPage />} />
        <Route path="/images/:id" element={<ImageDetailPage />} />
      </Routes>
    </>
  )
}

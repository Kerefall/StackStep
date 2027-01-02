import { createBrowserRouter, Navigate } from 'react-router'
import HomePage from './pages/Home'
import CoursePage from './pages/Course'
import { Layout, RouteError } from './ui/Layout'
import NotFound from './pages/NotFound'

const page = (load: () => Promise<{ default: React.ComponentType }>) => () => load().then(m => ({ Component: m.default }))

export const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  errorElement: <RouteError />,
  hydrateFallbackElement: <p className="page loading">Загружаем страницу…</p>,
  children: [{
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'courses', element: <Navigate to="/#courses" replace /> },
      { path: 'courses/:course', element: <CoursePage /> },
      { path: 'courses/:course/summary/:module', lazy: page(() => import('./pages/Summary')) },
      { path: 'courses/:course/review', lazy: page(() => import('./pages/Review')) },
      { path: 'courses/:course/exam', lazy: page(() => import('./pages/Exam')) },
      { path: 'courses/:course/:lesson/:step?', lazy: page(() => import('./pages/Lesson')) },
      { path: 'login', lazy: page(() => import('./pages/Login')) },
      { path: 'register', lazy: page(() => import('./pages/Register')) },
      { path: 'reset', lazy: page(() => import('./pages/Reset')) },
      { path: 'profile', lazy: page(() => import('./pages/Profile')) },
      { path: 'privacy', lazy: page(() => import('./pages/Privacy')) },
      {
        path: 'admin', lazy: page(() => import('./admin/AdminLayout')),
        children: [
          { index: true, lazy: page(() => import('./admin/Stats')) },
          { path: 'users', lazy: page(() => import('./admin/Users')) },
          { path: 'courses', lazy: page(() => import('./admin/Courses')) },
          { path: 'courses/:id', lazy: page(() => import('./admin/CourseEditor')) },
          { path: 'lessons/:id', lazy: page(() => import('./admin/LessonEditor')) },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  }],
}])

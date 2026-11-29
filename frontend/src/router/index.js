
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/blogs',
    name: 'Blogs',
    component: () => import('../views/BlogsView.vue')
  },
  {
    path: '/write',
    name: 'Write',
    component: () => import('../views/WriteView.vue')
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue')
  },

  // User Login
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue')
  },

  // Admin Login
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../views/AdminLoginView.vue')
  },

  // Admin Dashboard
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('../views/AdminDashboardView.vue'),
    meta: {
      requiresAdmin: true
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,

  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        top: 90,
        behavior: 'smooth'
      }
    }

    return { top: 0 }
  }
})

// Admin Route Protection
router.beforeEach(async (to) => {
  if (!to.meta.requiresAdmin) {
    return true
  }

  const token = localStorage.getItem('token')

  // No token: redirect to Admin Login
  if (!token) {
    return {
      name: 'AdminLogin',
      query: { redirect: to.fullPath }
    }
  }

  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      return {
        name: 'AdminLogin',
        query: { redirect: to.fullPath }
      }
    }

    if (!response.ok) {
      console.error('Profile request failed:', response.status)
      return false
    }

    const result = await response.json()
    const userData = result.user || result.data
    const userRole = userData?.role

    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData))
    }

    // Only Admin can enter Dashboard
    if (userRole === 'admin') {
      return true
    }

    // Normal User cannot enter Admin Dashboard
    if (userRole === 'user') {
      return { name: 'Blogs' }
    }

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    return { name: 'AdminLogin' }

  } catch (error) {
    console.error('Admin authentication error:', error)
    return false
  }
})

export default router

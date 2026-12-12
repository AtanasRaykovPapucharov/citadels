const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'title', component: () => import('pages/TitlePage.vue') },
      { path: 'play', name: 'play', component: () => import('pages/GamePage.vue') },
      { path: 'endings', name: 'endings', component: () => import('pages/EndingsPage.vue') },
      { path: 'codex', name: 'codex', component: () => import('pages/CodexPage.vue') }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]
export default routes

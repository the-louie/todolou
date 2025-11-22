import React from 'react'

interface AppLayoutProps {
  children: React.ReactNode
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>ToDoLo</h1>
        <nav>
          <a href="/">Dashboard</a>
          <a href="/health">Health Check</a>
        </nav>
      </header>
      <main className="app-main">
        {children}
      </main>
      <footer className="app-footer">
        <p>ToDoLo - A smarter TODO app</p>
      </footer>
    </div>
  )
}

export default AppLayout

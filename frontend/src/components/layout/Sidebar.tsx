import React from 'react'

const Sidebar: React.FC = () => {
  return (
    <aside>
      <nav>
        <ul>
          <li><a href="/">Dashboard</a></li>
          <li><a href="/projects">Projects</a></li>
          <li><a href="/tasks">Tasks</a></li>
          <li><a href="/settings">Settings</a></li>
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar

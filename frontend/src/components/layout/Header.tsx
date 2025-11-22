import React from 'react'

const Header: React.FC = () => {
  return (
    <header>
      <h1>ToDoLo</h1>
      <nav>
        <a href="/">Dashboard</a>
        <a href="/health">Health</a>
      </nav>
    </header>
  )
}

export default Header

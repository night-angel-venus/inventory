import { useState, useEffect } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import apiClient from './api/client'

function App() {
  const [items, setItems] = useState([])

  useEffect(() => {
    apiClient.get('/items')
    .then(response => setItems(response.data))
    .catch(error => console.error("Error fetching:", error));
  }, []);

  return (
    <>
      {items.map((item) => (
        <div key={item.id}> 
            <h1>{item.name} {item.stock}</h1>
        </div>
      ))}
    </>
  )
}

export default App

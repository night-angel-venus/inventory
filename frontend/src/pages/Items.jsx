import { useState, useEffect } from "react"
import apiClient from "../api/client"

function Items() {


    const [items, setItems] = useState([]);
    const [formData, setFormData] = useState(
        {
            name: '',
            price: '',
            stock: 0
        }
    )

    const [message, setMessage] = useState('')

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async() => {
        try {
            const response = await apiClient.get('/items');
            setItems(response.data);
        } catch (error) {
            console.error("Error fetching items", error);
        }
    }

    // ! For the textfields to actually have the data the user will type
    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({...formData, [name]: value});
    }

    const handleSubmit = async(e) => {
        e.preventDefault()

        try {

            // ! 1. send formData to API
            await apiClient.post('/items', {
                name: formData.name,
                price: Number(formData.price),
                stock: Number(formData.stock)
            });
            
            setMessage('Success');
            
            // ! immediately RESET Form 
            setFormData({name: '', price: '', stock: 0})
            
            // ! Refresh the items list (call GET)
            fetchItems()
        } catch (error) {
            setMessage(error.response?.data?.detail || 'Error creating item');
        }
    }

  return (
    <div>
      <h2>Item Registry</h2>
      
      {message && <p><strong>{message}</strong></p>}

      {/* Create Item Form */}
      <div>
        <h3>Register New Item</h3>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Item Name: </label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div>
            <label>Price: </label>
            <input 
              type="number" 
              name="price" 
              value={formData.price} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div>
            <label>Initial Stock: </label>
            <input 
              type="number" 
              name="stock" 
              value={formData.stock} 
              onChange={handleChange} 
              required 
            />
          </div>
          <button type="submit">Add Item</button>
        </form>
      </div>


      {/* Display Items List */}
      <div>
        <h3>All Items</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Price</th>
              <th>Current Stock</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.price}</td>
                <td>{item.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Items
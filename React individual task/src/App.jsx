

import { useState, useMemo, useCallback, useRef } from 'react'
import {
  Routes,
  Route,
  Link,
  useParams
} from 'react-router-dom'
import useLocalStorage from './useLocalStorage'
import './App.css'

const rooms = [
  'Հյուրասենյակ',
  'Խոհանոց',
  'Ննջասենյակ',
  'Լոգասենյակ',
  'Միջանցք'
]

const apiNames = ['Սեղան', 'Աթոռ', 'Պահարան', 'Լամպ', 'Գորգ']

function App() {
  const [items, setItems] = useLocalStorage('homeItems', [
    { id: 1, name: 'Հեռուստացույց', price: 150000, room: 'Հյուրասենյակ', warranty: '2027-05-10' },
    { id: 2, name: 'Սառնարան', price: 280000, room: 'Խոհանոց', warranty: '2028-01-15' },
    { id: 3, name: 'Մահճակալ', price: 120000, room: 'Ննջասենյակ', warranty: '' }
  ])

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [room, setRoom] = useState('Հյուրասենյակ')
  const [warranty, setWarranty] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterRoom, setFilterRoom] = useState('Բոլոր սենյակները')
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [apiEmpty, setApiEmpty] = useState(false)

  const searchInputRef = useRef(null)

  const total = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price, 0)
  }, [items])

  const roomSummary = useMemo(() => {
    return rooms.map(roomName => {
      const roomItems = items.filter(item => item.room === roomName)

      return {
        name: roomName,
        count: roomItems.length,
        total: roomItems.reduce((sum, item) => sum + item.price, 0)
      }
    })
  }, [items])

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesName = item.name.toLowerCase().includes(search.toLowerCase())
      const matchesRoom =
        filterRoom === 'Բոլոր սենյակները' || item.room === filterRoom

      return matchesName && matchesRoom
    })
  }, [items, search, filterRoom])

  const loadApiItems = useCallback(async () => {
    setLoading(true)
    setApiError('')
    setApiEmpty(false)

    try {
      const response = await fetch('https://dummyjson.com/products?limit=5')

      if (!response.ok) {
        throw new Error('Տվյալները չհաջողվեց ստանալ։')
      }

      const data = await response.json()

      if (!data.products || data.products.length === 0) {
        setApiEmpty(true)
        return
      }

      const apiItems = data.products.map((product, index) => ({
        id: Date.now() + index,
        name: apiNames[index] || product.title,
        price: 0,
        room: 'Հյուրասենյակ',
        warranty: ''
      }))

      setItems(previousItems => [...previousItems, ...apiItems])
    } catch (error) {
      setApiError('Տվյալների բեռնման ժամանակ սխալ առաջացավ։')
    } finally {
      setLoading(false)
    }
  }, [setItems])

  const addItem = useCallback((event) => {
    event.preventDefault()

    if (!name.trim()) {
      setError('Խնդրում ենք լրացնել իրի անունը։')
      return
    }

    if (price === '' || !Number.isFinite(Number(price)) || Number(price) < 0) {
      setError('Գինը պետք է լինի զրո կամ դրական թիվ։')
      return
    }

    const newItem = {
      id: Date.now(),
      name: name.trim(),
      price: Number(price),
      room,
      warranty
    }

    setItems(previousItems => [...previousItems, newItem])

    setName('')
    setPrice('')
    setRoom('Հյուրասենյակ')
    setWarranty('')
    setError('')
  }, [name, price, room, warranty, setItems])

  const deleteItem = useCallback((id) => {
    if (window.confirm('Ջնջե՞լ այս իրը։')) {
      setItems(previousItems =>
        previousItems.filter(item => item.id !== id)
      )
    }
  }, [setItems])

  function editItem(item) {
    const newName = prompt('Նոր անունը՝', item.name)
    if (newName === null || !newName.trim()) return

    const newPrice = prompt('Նոր գինը՝', item.price)
    if (newPrice === null) return

    if (
      newPrice.trim() === '' ||
      !Number.isFinite(Number(newPrice)) ||
      Number(newPrice) < 0
    ) {
      alert('Գինը պետք է լինի զրո կամ դրական թիվ։')
      return
    }

    const newRoom = prompt(
      `Ընտրեք սենյակը՝\n${rooms.join('\n')}`,
      item.room
    )
    if (newRoom === null) return

    if (!rooms.includes(newRoom)) {
      alert('Այդպիսի սենյակ գոյություն չունի։')
      return
    }

    const newWarranty = prompt(
      'Երաշխիքի ավարտի ամսաթիվը (YYYY-MM-DD), կամ թողեք դատարկ՝',
      item.warranty
    )
    if (newWarranty === null) return

    setItems(previousItems =>
      previousItems.map(i =>
        i.id === item.id
          ? {
              ...i,
              name: newName.trim(),
              price: Number(newPrice),
              room: newRoom,
              warranty: newWarranty
            }
          : i
      )
    )
  }

  function focusSearch() {
    searchInputRef.current?.focus()
  }

  return (
    <div className="app">
      <header>
        <h1>Home Inventory</h1>
        <p>Տնային գույքի հաշվառման համակարգ</p>

        <nav>
          <Link to="/">Գլխավոր էջ</Link>
          <Link to="/rooms">Սենյակներ</Link>
        </nav>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <div className="summary">
                <h2>Գույքի ընդհանուր արժեքը</h2>
                <h1>{total.toLocaleString()} ֏</h1>
                <p>Ընդհանուր իրերի քանակը՝ {items.length}</p>
              </div>

              <section className="form-section">
                <h2>Ավելացնել նոր իր</h2>

                <form onSubmit={addItem}>
                  <label htmlFor="itemName">Իրի անունը</label>
                  <input
                    id="itemName"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Օրինակ՝ Սեղան"
                  />

                  <label htmlFor="itemPrice">Գինը (դրամ)</label>
                  <input
                    id="itemPrice"
                    type="number"
                    min="0"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="Օրինակ՝ 50000"
                  />

                  <label htmlFor="itemRoom">Սենյակը</label>
                  <select
                    id="itemRoom"
                    value={room}
                    onChange={e => setRoom(e.target.value)}
                  >
                    {rooms.map(r => <option key={r}>{r}</option>)}
                  </select>

                  <label htmlFor="itemWarranty">
                    Երաշխիքի ավարտի ամսաթիվը
                  </label>
                  <input
                    id="itemWarranty"
                    type="date"
                    value={warranty}
                    onChange={e => setWarranty(e.target.value)}
                  />

                  {error && <p className="error">{error}</p>}

                  <button type="submit">Ավելացնել իր</button>
                </form>
              </section>

              <section className="api-section">
                <h2>Տվյալների բեռնում API-ից</h2>

                <button
                  type="button"
                  onClick={loadApiItems}
                  disabled={loading}
                >
                  {loading ? 'Բեռնվում է...' : 'Բեռնել տվյալները API-ից'}
                </button>

                {loading && <p>Խնդրում ենք սպասել...</p>}
                {apiError && <p className="error">{apiError}</p>}
                {apiEmpty && <p>API-ում տվյալներ չեն գտնվել։</p>}
              </section>

              <section className="search-section">
                <h2>Որոնում և ֆիլտրում</h2>

                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Փնտրել իրի անունով..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <button type="button" onClick={focusSearch}>
                  Ակտիվացնել որոնումը
                </button>

                <select
                  value={filterRoom}
                  onChange={e => setFilterRoom(e.target.value)}
                >
                  <option>Բոլոր սենյակները</option>
                  {rooms.map(r => <option key={r}>{r}</option>)}
                </select>
              </section>

              <h2>Տան իրերը</h2>

              <div className="items">
                {filteredItems.length === 0 ? (
                  <p>Իրեր չեն գտնվել։</p>
                ) : (
                  filteredItems.map(item => (
                    <div className="item" key={item.id}>
                      <h3>{item.name}</h3>
                      <p>Սենյակ՝ {item.room}</p>
                      <p>Արժեք՝ {item.price.toLocaleString()} ֏</p>
                      <p>Երաշխիք՝ {item.warranty || 'Երաշխիք չկա'}</p>

                      <Link to={`/item/${item.id}`}>
                        Դիտել մանրամասները
                      </Link>

                      <div>
                        <button
                          type="button"
                          onClick={() => editItem(item)}
                        >
                          Խմբագրել
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deleteItem(item.id)}
                        >
                          Ջնջել
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </main>
          }
        />

        <Route
          path="/rooms"
          element={<RoomsPage roomSummary={roomSummary} />}
        />

        <Route
          path="/item/:id"
          element={<ItemDetails items={items} />}
        />
      </Routes>
    </div>
  )
}

function RoomsPage({ roomSummary }) {
  return (
    <main>
      <h2>Սենյակների ամփոփում</h2>

      <div className="items">
        {roomSummary.map(room => (
          <div className="item" key={room.name}>
            <h3>{room.name}</h3>
            <p>Իրերի քանակը՝ {room.count}</p>
            <p>Ընդհանուր արժեքը՝ {room.total.toLocaleString()} ֏</p>
          </div>
        ))}
      </div>

      <Link to="/">Վերադառնալ գլխավոր էջ</Link>
    </main>
  )
}

function ItemDetails({ items }) {
  const { id } = useParams()
  const item = items.find(i => i.id === Number(id))

  if (!item) {
    return (
      <main>
        <h2>Իրը չի գտնվել։</h2>
        <Link to="/">Վերադառնալ գլխավոր էջ</Link>
      </main>
    )
  }

  return (
    <main>
      <h2>Իրի մանրամասները</h2>

      <div className="item">
        <h3>{item.name}</h3>
        <p>Սենյակ՝ {item.room}</p>
        <p>Գին՝ {item.price.toLocaleString()} ֏</p>
        <p>Երաշխիք՝ {item.warranty || 'Երաշխիք չկա'}</p>
      </div>

      <Link to="/">Վերադառնալ գլխավոր էջ</Link>
    </main>
  )
}

export default App
